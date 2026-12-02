/**
 * Implementação didática de BPE (Byte Pair Encoding), o algoritmo de
 * tokenização usado (com variações) pela maioria dos LLMs.
 *
 * Ideia central:
 *  1. Comece com cada caractere sendo um token.
 *  2. Conte qual par de tokens vizinhos aparece mais no corpus de treino.
 *  3. Junte esse par num token novo ("merge") e repita.
 *
 * Depois de N junções, palavras e pedaços frequentes viram um único token,
 * enquanto palavras raras continuam quebradas em pedaços menores.
 *
 * Diferenças para tokenizadores reais (simplificações intencionais):
 *  - Trabalhamos com caracteres Unicode, não com bytes.
 *  - O corpus de treino é minúsculo (alguns parágrafos).
 *  - Não há tokens especiais (<início>, <fim>...).
 */

/** Um "merge" aprendido: juntar `a` + `b` num novo token. */
export type Merge = readonly [string, string];

/**
 * Pré-tokenização: separa o texto em "palavras", mantendo o espaço
 * anterior grudado na palavra (como fazem os tokenizadores estilo GPT).
 * Merges nunca atravessam a fronteira entre dois pedaços.
 */
export function preTokenize(text: string): string[] {
  return text.match(/ ?[\p{L}\p{N}]+| ?[^\s\p{L}\p{N}]+|\s+/gu) ?? [];
}

/** Chave única para um par de tokens (usamos um separador improvável). */
const pairKey = (a: string, b: string) => `${a}\u0000${b}`;

/**
 * Treina o BPE: devolve a lista ordenada de merges aprendidos.
 *
 * @param corpus   texto de treino
 * @param numMerges quantas junções aprender (tamanho do vocabulário extra)
 */
export function trainBPE(corpus: string, numMerges: number): Merge[] {
  // Frequência de cada "palavra" pré-tokenizada.
  const wordFreq = new Map<string, number>();
  for (const w of preTokenize(corpus)) wordFreq.set(w, (wordFreq.get(w) ?? 0) + 1);

  // Cada palavra começa como uma lista de caracteres.
  const words: { symbols: string[]; freq: number }[] = [...wordFreq].map(([w, freq]) => ({
    symbols: Array.from(w),
    freq,
  }));

  const merges: Merge[] = [];
  for (let step = 0; step < numMerges; step++) {
    // 1) Conta os pares vizinhos, ponderando pela frequência da palavra.
    const counts = new Map<string, { a: string; b: string; n: number }>();
    for (const { symbols, freq } of words) {
      for (let i = 0; i < symbols.length - 1; i++) {
        const a = symbols[i]!;
        const b = symbols[i + 1]!;
        const key = pairKey(a, b);
        const entry = counts.get(key);
        if (entry) entry.n += freq;
        else counts.set(key, { a, b, n: freq });
      }
    }
    if (counts.size === 0) break; // nada mais para juntar

    // 2) Escolhe o par mais frequente (desempate alfabético = determinístico).
    let best: { a: string; b: string; n: number } | undefined;
    for (const c of counts.values()) {
      if (
        !best ||
        c.n > best.n ||
        (c.n === best.n && pairKey(c.a, c.b) < pairKey(best.a, best.b))
      ) {
        best = c;
      }
    }
    if (!best || best.n < 2) break; // pares únicos não valem um token novo

    // 3) Aplica o merge em todas as palavras.
    merges.push([best.a, best.b]);
    for (const w of words) w.symbols = applyMerge(w.symbols, best.a, best.b);
  }
  return merges;
}

/** Junta todas as ocorrências do par (a, b) numa lista de símbolos. */
function applyMerge(symbols: string[], a: string, b: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < symbols.length) {
    if (i < symbols.length - 1 && symbols[i] === a && symbols[i + 1] === b) {
      out.push(a + b);
      i += 2;
    } else {
      out.push(symbols[i]!);
      i += 1;
    }
  }
  return out;
}

/**
 * Tokeniza um texto usando os merges aprendidos.
 * Os merges são aplicados na mesma ordem (prioridade) em que foram aprendidos.
 */
export function encode(text: string, merges: readonly Merge[]): string[] {
  const rank = new Map<string, number>();
  merges.forEach(([a, b], i) => rank.set(pairKey(a, b), i));

  const tokens: string[] = [];
  for (const piece of preTokenize(text)) {
    let symbols = Array.from(piece);
    // Enquanto existir algum par conhecido, junta o de menor rank (mais prioritário).
    for (;;) {
      let bestRank = Infinity;
      let bestPair: [string, string] | undefined;
      for (let i = 0; i < symbols.length - 1; i++) {
        const r = rank.get(pairKey(symbols[i]!, symbols[i + 1]!));
        if (r !== undefined && r < bestRank) {
          bestRank = r;
          bestPair = [symbols[i]!, symbols[i + 1]!];
        }
      }
      if (!bestPair) break;
      symbols = applyMerge(symbols, bestPair[0], bestPair[1]);
    }
    tokens.push(...symbols);
  }
  return tokens;
}

/**
 * Monta o vocabulário (token → id). Os ids são só números de "catálogo":
 * é isso que o modelo realmente recebe, nunca o texto.
 * Caracteres base vêm primeiro, depois os tokens criados por merges.
 */
export function buildVocab(corpus: string, merges: readonly Merge[]): Map<string, number> {
  const vocab = new Map<string, number>();
  const baseChars = [...new Set(Array.from(corpus))].sort();
  for (const c of baseChars) vocab.set(c, vocab.size);
  for (const [a, b] of merges) if (!vocab.has(a + b)) vocab.set(a + b, vocab.size);
  return vocab;
}
