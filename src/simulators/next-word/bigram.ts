/**
 * Um "modelo de linguagem" de brinquedo: o modelo de bigramas.
 *
 * Ele só olha a ÚLTIMA palavra e responde: "no texto de treino, depois
 * desta palavra, quais palavras vieram e com que frequência?".
 *
 * Um LLM de verdade olha milhares de tokens de contexto e usa bilhões de
 * parâmetros em vez de uma tabela de contagens — mas a tarefa é a mesma:
 * prever a distribuição de probabilidade do próximo token.
 */

/** Tabela de contagens: palavra → (próxima palavra → nº de vezes). */
export type BigramCounts = Map<string, Map<string, number>>;

/** Separa o texto em palavras minúsculas e pontuação. */
export function words(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+|[.,!?;:]/gu) ?? [];
}

/** "Treina" o modelo: conta quais palavras seguem quais. */
export function trainBigrams(corpus: string, weight = 1, into: BigramCounts = new Map()): BigramCounts {
  const ws = words(corpus);
  for (let i = 0; i < ws.length - 1; i++) {
    const a = ws[i]!;
    const b = ws[i + 1]!;
    if (!into.has(a)) into.set(a, new Map());
    const row = into.get(a)!;
    row.set(b, (row.get(b) ?? 0) + weight);
  }
  return into;
}

/** Copia profunda de uma tabela (para "ajustar" sem estragar a original). */
export function cloneCounts(counts: BigramCounts): BigramCounts {
  return new Map([...counts].map(([k, row]) => [k, new Map(row)]));
}

export interface Prediction {
  word: string;
  prob: number;
}

/** Distribuição do próximo token, do mais provável ao menos provável. */
export function predictNext(counts: BigramCounts, word: string, topN = 5): Prediction[] {
  const row = counts.get(word.toLowerCase());
  if (!row) return [];
  const total = [...row.values()].reduce((a, b) => a + b, 0);
  return [...row]
    .map(([w, n]) => ({ word: w, prob: n / total }))
    .sort((a, b) => b.prob - a.prob || a.word.localeCompare(b.word))
    .slice(0, topN);
}

/** Corpus genérico usado na lição "O que é um LLM". */
export const GENERAL_CORPUS = `
o menino foi para a escola de manhã. a menina foi para a praia com a família.
o cachorro correu para o parque. o gato dormiu no sofá da sala.
a escola fica perto do parque. o parque tem muitas árvores e um lago.
de manhã o menino tomou café com pão. a família foi para o parque no domingo.
o cachorro gosta de correr no parque. o gato gosta de dormir no sol.
a menina gosta de ler livros na escola. o menino gosta de jogar bola no parque.
no domingo a família almoçou na casa da avó. a avó fez um bolo de chocolate.
o bolo de chocolate estava delicioso. a menina comeu bolo e tomou suco.
`;

/** Corpus "geral" para o exemplo de ajuste fino (a palavra banco = assento). */
export const FINETUNE_BASE_CORPUS = `
ele sentou no banco da praça para descansar. o banco da praça é de madeira.
a velhinha alimentava os pombos sentada no banco. pintaram o banco de verde.
o banco de madeira ficava embaixo da árvore. sentamos no banco do jardim.
o banco do parque estava molhado de chuva. o banco de pedra era frio.
`;

/** Corpus de domínio (financeiro) usado para "ajustar" o modelo. */
export const FINETUNE_DOMAIN_CORPUS = `
o banco aprovou o empréstimo do cliente. o cliente abriu uma conta no banco digital.
o banco cobra juros no cartão de crédito. o banco digital oferece conta sem tarifa.
o gerente do banco analisou o crédito. o banco aprovou o financiamento da casa.
o cliente pagou a fatura do cartão. o banco central definiu a taxa de juros.
`;
