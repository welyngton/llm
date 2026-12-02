/**
 * RAG (Retrieval-Augmented Generation) de brinquedo.
 *
 * Etapas de um RAG real:
 *   1. Quebrar documentos em pedaços (chunks).
 *   2. Transformar cada pedaço em um vetor (embedding).
 *   3. Na pergunta: transformar a pergunta em vetor e buscar os pedaços
 *      mais parecidos (similaridade de cosseno).
 *   4. Colar esses pedaços no prompt e pedir ao LLM para responder com base neles.
 *
 * Aqui, no lugar de embeddings de uma rede neural, usamos TF-IDF: um vetor
 * de "palavras importantes". Ele não entende sinônimos (um embedding real
 * entende), mas o fluxo é exatamente o mesmo.
 */

export interface Doc {
  id: string;
  title: string;
  text: string;
}

/** Palavras muito comuns que não ajudam a diferenciar documentos. */
const STOPWORDS = new Set(
  ('a o as os um uma uns umas de da do das dos e é em no na nos nas por para com sem que se ' +
    'ao aos à às ou mas como mais menos muito muita meu minha seu sua eu você vocês ele ela eles elas ' +
    'qual quais quando onde quem tem têm ter ser são foi há isso este esta esse essa nosso nossa ' +
    'pode posso preciso sobre até também já não sim me te lhe').split(' '),
);

/** Remove acentos, deixa minúsculo e separa palavras relevantes. */
export function terms(text: string): string[] {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .match(/[a-z0-9]+/g) ?? []
  )
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map(stem);
}

/** "Stemming" ingênuo: corta plurais simples para "entrega" ≈ "entregas". */
function stem(w: string): string {
  if (w.length > 4 && w.endsWith('s')) return w.slice(0, -1);
  return w;
}

/** Vetor esparso: termo → peso. */
export type SparseVector = Map<string, number>;

export interface Index {
  docs: Doc[];
  vectors: SparseVector[];
  idf: Map<string, number>;
}

/** Indexa os documentos (etapa feita uma vez, antes das perguntas). */
export function buildIndex(docs: Doc[]): Index {
  const docTerms = docs.map((d) => terms(`${d.title} ${d.text}`));
  const df = new Map<string, number>();
  for (const ts of docTerms) for (const t of new Set(ts)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = docs.length;
  const idf = new Map([...df].map(([t, f]) => [t, Math.log((n + 1) / (f + 1)) + 1]));
  return { docs, idf, vectors: docTerms.map((ts) => tfidf(ts, idf)) };
}

function tfidf(ts: string[], idf: Map<string, number>): SparseVector {
  const v: SparseVector = new Map();
  for (const t of ts) v.set(t, (v.get(t) ?? 0) + 1);
  for (const [t, tf] of v) v.set(t, tf * (idf.get(t) ?? 0));
  return v;
}

/** Similaridade de cosseno entre dois vetores esparsos (0 a 1 aqui). */
export function cosine(a: SparseVector, b: SparseVector): number {
  let dot = 0;
  for (const [t, w] of a) dot += w * (b.get(t) ?? 0);
  const norm = (v: SparseVector) => Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0));
  const na = norm(a);
  const nb = norm(b);
  return na && nb ? dot / (na * nb) : 0;
}

export interface Hit {
  doc: Doc;
  score: number;
  /** Termos da pergunta que apareceram no documento. */
  matched: string[];
}

/** Busca: devolve todos os documentos ordenados por similaridade. */
export function search(index: Index, query: string): Hit[] {
  const qTerms = terms(query);
  const q = tfidf(qTerms, index.idf);
  return index.docs
    .map((doc, i) => ({
      doc,
      score: cosine(q, index.vectors[i]!),
      matched: [...new Set(qTerms.filter((t) => index.vectors[i]!.has(t)))],
    }))
    .sort((a, b) => b.score - a.score);
}

/** Monta o prompt aumentado que seria enviado ao LLM. */
export function buildPrompt(question: string, context: Doc[]): string {
  if (context.length === 0) {
    return `Pergunta: ${question}\n\nResposta:`;
  }
  const ctx = context.map((d, i) => `[${i + 1}] ${d.title}: ${d.text}`).join('\n');
  return (
    'Responda usando APENAS as informações abaixo. ' +
    'Se a resposta não estiver nelas, diga que não sabe. Cite a fonte entre colchetes.\n\n' +
    `Contexto:\n${ctx}\n\nPergunta: ${question}\n\nResposta:`
  );
}

/** Base de conhecimento de exemplo: uma cafeteria fictícia. */
export const SAMPLE_DOCS: Doc[] = [
  { id: 'horario', title: 'Horário de funcionamento', text: 'O Café Aurora abre de segunda a sexta das 7h às 20h. Aos sábados funciona das 8h às 14h. Fecha aos domingos e feriados.' },
  { id: 'entrega', title: 'Entregas', text: 'Fazemos entregas em um raio de 5 km. A taxa de entrega é de R$ 6,00 e pedidos acima de R$ 80,00 têm entrega grátis. O prazo médio é de 40 minutos.' },
  { id: 'pagamento', title: 'Formas de pagamento', text: 'Aceitamos Pix, cartão de crédito, cartão de débito e vale-refeição. Não aceitamos cheque.' },
  { id: 'wifi', title: 'Wi-Fi', text: 'O Wi-Fi é gratuito para clientes. A senha fica impressa na nota fiscal e muda toda segunda-feira.' },
  { id: 'gluten', title: 'Opções sem glúten', text: 'Temos pão de queijo, bolo de fubá e tapioca sem glúten. Os itens sem glúten são preparados em área separada para evitar contaminação.' },
  { id: 'vegano', title: 'Opções veganas', text: 'Oferecemos leite de aveia e de amêndoas sem custo extra, sanduíche de grão-de-bico e brownie vegano.' },
  { id: 'fidelidade', title: 'Programa de fidelidade', text: 'A cada 10 cafés comprados, o cliente ganha 1 café grátis. Os pontos ficam no aplicativo e expiram em 6 meses.' },
  { id: 'pets', title: 'Animais de estimação', text: 'Animais de estimação são bem-vindos na área externa. Oferecemos potes de água para os pets.' },
  { id: 'eventos', title: 'Eventos e reservas', text: 'O salão do segundo andar pode ser reservado para eventos de até 30 pessoas. A reserva deve ser feita com 7 dias de antecedência pelo telefone.' },
  { id: 'cancelamento', title: 'Cancelamento de pedidos', text: 'Pedidos de entrega podem ser cancelados sem custo em até 5 minutos após a confirmação. Depois disso, o valor é reembolsado apenas se o pedido atrasar mais de 30 minutos.' },
];

export const SAMPLE_QUESTIONS = [
  'Vocês abrem no domingo?',
  'Quanto custa a entrega?',
  'Tem alguma opção sem glúten?',
  'Posso levar meu cachorro?',
  'Qual é a senha do wi-fi?',
  'Posso pagar com cheque?',
  'Vocês vendem pizza?',
];
