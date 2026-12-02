/**
 * Cálculos de velocidade de geração (tokens por segundo).
 *
 * Na fase de geração (decode), para produzir CADA token o hardware precisa
 * ler praticamente todos os pesos do modelo da memória. Por isso a
 * velocidade costuma ser limitada pela largura de banda da memória, e não
 * pelo poder de cálculo:
 *
 *   tokens/s (máximo teórico) ≈ largura de banda (bytes/s) ÷ tamanho do modelo (bytes)
 *
 * Na prática obtém-se uma fração disso (eficiência de 50–80%).
 */

export interface Hardware {
  id: string;
  label: string;
  /** Largura de banda de memória em GB/s (valores típicos, aproximados). */
  bandwidthGBs: number;
}

export const HARDWARE: Hardware[] = [
  { id: 'phone', label: 'Celular topo de linha (~60 GB/s)', bandwidthGBs: 60 },
  { id: 'laptop', label: 'Notebook com DDR5 (~90 GB/s)', bandwidthGBs: 90 },
  { id: 'unified', label: 'Computador com memória unificada (~400 GB/s)', bandwidthGBs: 400 },
  { id: 'gamer', label: 'GPU de jogos (~1.000 GB/s)', bandwidthGBs: 1000 },
  { id: 'dc', label: 'GPU de datacenter (~3.300 GB/s)', bandwidthGBs: 3300 },
];

/** Eficiência prática típica em relação ao limite teórico. */
export const DEFAULT_EFFICIENCY = 0.7;

/** Estimativa de tokens/s na geração para um modelo de `modelBytes`. */
export function estimateDecodeTps(modelBytes: number, bandwidthGBs: number, efficiency = DEFAULT_EFFICIENCY): number {
  if (modelBytes <= 0) return 0;
  return (bandwidthGBs * 1e9 * efficiency) / modelBytes;
}

/**
 * Tempo total para receber uma resposta:
 * TTFT (tempo até o primeiro token, que inclui processar o prompt) + n ÷ tps.
 */
export function totalResponseSeconds(ttftSeconds: number, outputTokens: number, tps: number): number {
  return ttftSeconds + (tps > 0 ? outputTokens / tps : Infinity);
}

/**
 * Velocidade de leitura humana aproximada, em tokens/s.
 * ~250 palavras/min ≈ 4 palavras/s ≈ 5–6 tokens/s em português.
 */
export const HUMAN_READING_TPS = 5.5;
