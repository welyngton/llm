/**
 * Lógica de amostragem (decoding): como o modelo transforma "pontuações"
 * (logits) em probabilidades e escolhe o próximo token.
 *
 * Pipeline típico:
 *   logits → ÷ temperatura → softmax → filtro top-k → filtro top-p → sorteio
 */

/** Um candidato a próximo token com sua pontuação bruta (logit). */
export interface Candidate {
  token: string;
  logit: number;
}

/**
 * Softmax com temperatura.
 * - T < 1 "afia" a distribuição (o favorito fica ainda mais provável).
 * - T > 1 "achata" a distribuição (opções improváveis ganham chance).
 * - T = 0 é tratado como escolha gulosa (greedy): 100% no maior logit.
 */
export function softmax(logits: readonly number[], temperature: number): number[] {
  if (logits.length === 0) return [];
  if (temperature <= 0) {
    const best = logits.indexOf(Math.max(...logits));
    return logits.map((_, i) => (i === best ? 1 : 0));
  }
  const scaled = logits.map((l) => l / temperature);
  const max = Math.max(...scaled); // subtrair o máximo evita overflow numérico
  const exps = scaled.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/** Renormaliza para somar 1 (mantém zeros como zeros). */
export function normalize(probs: readonly number[]): number[] {
  const sum = probs.reduce((a, b) => a + b, 0);
  return sum > 0 ? probs.map((p) => p / sum) : probs.slice();
}

/** Índices ordenados da maior para a menor probabilidade. */
function rankIndices(probs: readonly number[]): number[] {
  return probs.map((_, i) => i).sort((a, b) => probs[b]! - probs[a]! || a - b);
}

/** Top-k: mantém apenas os k tokens mais prováveis. */
export function topK(probs: readonly number[], k: number): number[] {
  if (k <= 0 || k >= probs.length) return probs.slice();
  const keep = new Set(rankIndices(probs).slice(0, k));
  return normalize(probs.map((p, i) => (keep.has(i) ? p : 0)));
}

/**
 * Top-p (nucleus sampling): mantém o menor grupo de tokens cuja
 * probabilidade acumulada chega a `p`.
 */
export function topP(probs: readonly number[], p: number): number[] {
  if (p >= 1) return probs.slice();
  const keep = new Set<number>();
  let cumulative = 0;
  for (const i of rankIndices(probs)) {
    keep.add(i);
    cumulative += probs[i]!;
    if (cumulative >= p) break;
  }
  return normalize(probs.map((q, i) => (keep.has(i) ? q : 0)));
}

export interface SamplingParams {
  temperature: number;
  topK: number;
  topP: number;
}

/** Aplica o pipeline completo e devolve a distribuição final. */
export function finalDistribution(logits: readonly number[], params: SamplingParams): number[] {
  return topP(topK(softmax(logits, params.temperature), params.topK), params.topP);
}

/** Sorteia um índice de acordo com as probabilidades. */
export function sampleIndex(probs: readonly number[], rng: () => number): number {
  const r = rng();
  let cumulative = 0;
  for (let i = 0; i < probs.length; i++) {
    cumulative += probs[i]!;
    if (r < cumulative) return i;
  }
  // Por arredondamento, pode sobrar um resto: devolve o último com prob > 0.
  for (let i = probs.length - 1; i >= 0; i--) if (probs[i]! > 0) return i;
  return 0;
}

/** Exemplos de "próximo token" com logits inventados (mas plausíveis). */
export const SAMPLING_PROMPTS: { prompt: string; candidates: Candidate[] }[] = [
  {
    prompt: 'O gato subiu no',
    candidates: [
      { token: 'telhado', logit: 3.4 },
      { token: 'muro', logit: 3.0 },
      { token: 'sofá', logit: 2.6 },
      { token: 'armário', logit: 2.1 },
      { token: 'colo', logit: 1.8 },
      { token: 'carro', logit: 1.0 },
      { token: 'computador', logit: 0.3 },
      { token: 'foguete', logit: -0.8 },
      { token: 'abacaxi', logit: -1.6 },
      { token: 'sindicato', logit: -2.4 },
    ],
  },
  {
    prompt: 'A capital do Brasil é',
    candidates: [
      { token: 'Brasília', logit: 6.0 },
      { token: 'linda', logit: 2.2 },
      { token: 'uma', logit: 1.9 },
      { token: 'conhecida', logit: 1.5 },
      { token: 'Rio', logit: 1.2 },
      { token: 'São', logit: 0.6 },
      { token: 'planejada', logit: 0.5 },
      { token: 'Salvador', logit: -0.4 },
      { token: 'Lisboa', logit: -1.5 },
      { token: 'pizza', logit: -3.0 },
    ],
  },
  {
    prompt: 'Era uma vez um dragão que',
    candidates: [
      { token: 'vivia', logit: 2.6 },
      { token: 'morava', logit: 2.4 },
      { token: 'adorava', logit: 2.0 },
      { token: 'tinha', logit: 1.9 },
      { token: 'cuspia', logit: 1.6 },
      { token: 'odiava', logit: 1.2 },
      { token: 'colecionava', logit: 0.9 },
      { token: 'tocava', logit: 0.6 },
      { token: 'programava', logit: 0.1 },
      { token: 'declarava', logit: -0.5 },
    ],
  },
];
