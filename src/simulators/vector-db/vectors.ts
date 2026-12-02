/**
 * Embeddings e banco vetorial de brinquedo.
 *
 * EMBEDDING: em vez de uma rede neural, usamos um "dicionário de
 * significados": cada palavra conhecida tem um peso em 8 temas (as 8
 * dimensões do vetor). O embedding de um texto é a soma dos vetores das
 * suas palavras, normalizada. Sinônimos têm vetores parecidos — por isso
 * "cão" encontra "cachorro", algo que a busca por palavras (TF-IDF) não faz.
 * Embeddings reais têm de centenas a milhares de dimensões, aprendidas
 * automaticamente e sem nomes legíveis.
 *
 * BANCO VETORIAL: guarda os vetores e responde "quais são os k mais
 * parecidos com este?". Mostramos duas estratégias:
 *  - busca exata (força bruta): compara com todos os vetores;
 *  - índice IVF (aproximado): agrupa os vetores em clusters e só compara
 *    com os clusters mais promissores — muito mais rápido, mas pode
 *    deixar algum resultado bom de fora.
 */
import { terms } from '../rag/rag';

/** As dimensões do nosso embedding de brinquedo. */
export const CONCEPTS = ['animais', 'comida', 'tecnologia', 'esportes', 'viagem', 'dinheiro', 'saúde', 'música'] as const;
export type Concept = (typeof CONCEPTS)[number];
export type Vector = number[];

const DIM = CONCEPTS.length;

/** Atalhos para escrever o léxico: A=animais, C=comida, T=tecnologia... */
const KEY: Record<string, number> = { A: 0, C: 1, T: 2, E: 3, V: 4, D: 5, S: 6, M: 7 };

/**
 * Léxico: "palavra(s): pesos". Ex.: "ração: A.7 C.3" = 70% animais, 30% comida.
 * Uma linha pode listar vários sinônimos separados por vírgula.
 */
const LEXICON_SRC = `
cachorro, cão, cães, cachorrinho, gato, gatinho, pet, animal, animais, bicho, filhote, latir, pássaro: A1
ração: A.7 C.3
passear: A.5 V.3 E.2
veterinário: A.6 S.4
peixe: A.6 C.4
receita, bolo, chocolate, feijoada, prato, comida, comer, jantar, almoço, fome, fruta, pizza, cozinhar, doce, café, lanche: C1
restaurante: C.7 V.3
dieta: C.5 S.5
típico: C.5 V.5
celular, bateria, computador, internet, app, aplicativo, inteligência, artificial, modelo, linguagem, programa, wifi, tecnologia, digital, notebook, robô: T1
senha, hacker, invadido, invadiu, invadiram, vírus, golpe: T.8 D.2
fone: T.5 M.5
ruído: T.5 M.5
time, venceu, campeonato, futebol, vôlei, regra, jogo, bola, gol, atleta, partida, esporte: E1
corrida, treino, treinar, correr: E.7 S.3
academia, exercício: E.5 S.5
praia: V.8 E.2
férias, passagem, avião, roteiro, lisboa, viajar, viagem, hotel, nordeste, turismo, mala, aeroporto: V1
rio: V.5 M.5
investir, poupança, tesouro, dívida, cartão, crédito, pix, transferência, banco, dinheiro, economizar, salário, pagar, barato, preço, caro, juros, gastar, gastando, gasto: D1
água: S.6 C.4
dor, cabeça, sono, médico, vacina, doença, saudável, remédio, febre, hospital, saúde, adulto: S1
dormir, dormem: S.7 A.3
acorde, violão, música, cantar, banda, show, guitarra, ouvir, som, cantor: M1
samba: M.8 V.2
carnaval: M.6 V.4
`;

/** Normaliza uma palavra do mesmo jeito que o texto será normalizado. */
const norm = (w: string) => terms(w)[0] ?? '';

/** Léxico já processado: palavra normalizada → vetor de 8 dimensões. */
export const LEXICON: Map<string, Vector> = (() => {
  const map = new Map<string, Vector>();
  for (const line of LEXICON_SRC.trim().split('\n')) {
    const [wordsPart, weightsPart] = line.split(':');
    const v: Vector = new Array(DIM).fill(0);
    for (const tok of weightsPart!.trim().split(/\s+/)) {
      v[KEY[tok[0]!]!] = Number(tok.slice(1).replace(/^\./, '0.'));
    }
    for (const w of wordsPart!.split(',')) {
      const key = norm(w.trim());
      if (key) map.set(key, v);
    }
  }
  return map;
})();

export function normalize(v: Vector): Vector {
  const n = Math.hypot(...v);
  return n === 0 ? v.slice() : v.map((x) => x / n);
}

export interface Embedding {
  vector: Vector;
  /** Palavras do texto que o "modelo" reconheceu. */
  known: string[];
}

/** Calcula o embedding de um texto (vetor unitário; zero se nada for reconhecido). */
export function embed(text: string): Embedding {
  const sum: Vector = new Array(DIM).fill(0);
  const known: string[] = [];
  for (const t of terms(text)) {
    const v = LEXICON.get(t);
    if (!v) continue;
    known.push(t);
    v.forEach((x, i) => (sum[i]! += x));
  }
  return { vector: normalize(sum), known };
}

/** Similaridade de cosseno (vetores já normalizados → produto escalar). */
export function cosine(a: Vector, b: Vector): number {
  return a.reduce((s, x, i) => s + x * b[i]!, 0);
}

/** Distância euclidiana (outra métrica comum). */
export function euclidean(a: Vector, b: Vector): number {
  return Math.hypot(...a.map((x, i) => x - b[i]!));
}

export interface StoredDoc {
  id: number;
  text: string;
  vector: Vector;
  /** Cluster do índice IVF (aqui: o tema dominante). */
  cluster: number;
}

export interface VectorStore {
  docs: StoredDoc[];
  /** Centróide (vetor médio) de cada cluster. */
  centroids: Vector[];
}

/** "Insere" os documentos no banco: calcula embeddings e monta o índice IVF. */
export function buildStore(texts: string[]): VectorStore {
  const docs = texts.map((text, id) => {
    const vector = embed(text).vector;
    const cluster = vector.indexOf(Math.max(...vector));
    return { id, text, vector, cluster };
  });
  const centroids = CONCEPTS.map((_, c) => {
    const members = docs.filter((d) => d.cluster === c);
    const sum: Vector = new Array(DIM).fill(0);
    for (const d of members) d.vector.forEach((x, i) => (sum[i]! += x));
    return normalize(sum);
  });
  return { docs, centroids };
}

export interface SearchResult {
  hits: { doc: StoredDoc; score: number }[];
  /** Quantos vetores foram comparados com a consulta. */
  comparisons: number;
  /** Clusters visitados (busca IVF) — todos, na busca exata. */
  probed: number[];
}

/** Busca exata: compara a consulta com todos os documentos. */
export function exactSearch(store: VectorStore, query: Vector, k: number): SearchResult {
  const hits = store.docs
    .map((doc) => ({ doc, score: cosine(query, doc.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
  return { hits, comparisons: store.docs.length, probed: CONCEPTS.map((_, i) => i) };
}

/**
 * Busca aproximada com índice IVF: compara a consulta com os centróides,
 * escolhe os `nprobe` clusters mais próximos e só procura dentro deles.
 */
export function ivfSearch(store: VectorStore, query: Vector, k: number, nprobe: number): SearchResult {
  const probed = store.centroids
    .map((c, i) => ({ i, score: cosine(query, c) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, nprobe)
    .map((x) => x.i);
  const candidates = store.docs.filter((d) => probed.includes(d.cluster));
  const hits = candidates
    .map((doc) => ({ doc, score: cosine(query, doc.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
  return { hits, comparisons: store.centroids.length + candidates.length, probed };
}

/** Recall: fração dos resultados exatos que a busca aproximada também achou. */
export function recall(exact: SearchResult, approx: SearchResult): number {
  if (exact.hits.length === 0) return 1;
  const ids = new Set(approx.hits.map((h) => h.doc.id));
  return exact.hits.filter((h) => ids.has(h.doc.id)).length / exact.hits.length;
}

/**
 * Projeção 2D para desenhar o mapa: cada tema é um ponto num círculo, e o
 * documento fica na média ponderada dos temas que ele tem. É só uma
 * visualização: o cálculo de similaridade usa as 8 dimensões completas.
 */
export function project2d(v: Vector): [number, number] {
  const total = v.reduce((s, x) => s + Math.max(0, x), 0);
  if (total === 0) return [0, 0];
  let x = 0;
  let y = 0;
  v.forEach((w, i) => {
    const angle = (2 * Math.PI * i) / DIM - Math.PI / 2;
    x += (Math.max(0, w) / total) * Math.cos(angle);
    y += (Math.max(0, w) / total) * Math.sin(angle);
  });
  return [x, y];
}

/** Memória ocupada só pelos vetores (sem índice nem metadados). */
export function vectorStorageBytes(count: number, dims: number, bytesPerValue: number): number {
  return count * dims * bytesPerValue;
}

/** Documentos de exemplo, 3 por tema (alguns misturam temas de propósito). */
export const SAMPLE_TEXTS = [
  'Meu cachorro adora passear no parque',
  'Gatos adoram caçar e brincar',
  'Como escolher a ração ideal para o seu pet',
  'Receita de bolo de chocolate fofinho',
  'Feijoada é um prato típico brasileiro',
  'Dieta saudável com frutas e muita água',
  'Como trocar a bateria do celular',
  'Inteligência artificial e modelos de linguagem',
  'Proteja sua senha contra hackers',
  'O time venceu o campeonato de futebol',
  'Treino de corrida para iniciantes',
  'Regras básicas do vôlei de praia',
  'Melhores praias do Nordeste para as férias',
  'Como economizar na passagem de avião',
  'Roteiro de três dias em Lisboa',
  'Como investir na poupança e no tesouro',
  'Dicas para sair das dívidas do cartão de crédito',
  'Pix: transferência instantânea pelo app do banco',
  'Beber água ajuda a evitar dor de cabeça',
  'Quantas horas de sono um adulto precisa',
  'Vacinas importantes para cães e gatos',
  'Aprenda os primeiros acordes no violão',
  'A história do samba e do carnaval no Rio',
  'Fone de ouvido com cancelamento de ruído',
];

export const SAMPLE_QUERIES = [
  'meu cão está com febre',
  'quero viajar gastando pouco',
  'música para treinar na academia',
  'o que comer no jantar',
  'alguém invadiu minha conta',
];
