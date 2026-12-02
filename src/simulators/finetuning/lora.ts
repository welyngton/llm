/**
 * Contas do ajuste fino (fine-tuning): completo vs LoRA vs QLoRA.
 *
 * LoRA congela os pesos originais e treina apenas duas matrizes pequenas
 * A (d × r) e B (r × d) para cada matriz-alvo d × d. A atualização efetiva
 * é W' = W + B·A, com "posto" (rank) r bem menor que d.
 *
 * Regra prática de memória para treinar com o otimizador Adam em precisão
 * mista: ~16 bytes por parâmetro TREINÁVEL (peso FP16 + gradiente + cópia
 * FP32 + dois estados do Adam). Parâmetros congelados só ocupam o peso.
 */

/** Bytes por parâmetro treinável (peso + gradiente + estados do otimizador). */
export const TRAINABLE_BYTES_PER_PARAM = 16;

/** Parâmetros treináveis do LoRA. */
export function loraParams(hidden: number, layers: number, rank: number, matricesPerLayer: number): number {
  // Cada matriz-alvo d×d ganha A (d×r) + B (r×d) = 2·d·r parâmetros.
  return layers * matricesPerLayer * 2 * hidden * rank;
}

export type Method = 'full' | 'lora' | 'qlora';

export interface TrainingMemory {
  trainable: number;
  frozenBytes: number;
  trainableBytes: number;
  total: number;
}

/**
 * Memória aproximada de treino (sem contar ativações, que dependem do lote).
 * - full:  todos os parâmetros são treináveis.
 * - lora:  base congelada em FP16 (2 bytes) + adaptadores treináveis.
 * - qlora: base congelada em 4 bits (~0,56 byte) + adaptadores treináveis.
 */
export function trainingMemory(method: Method, totalParams: number, adapterParams: number): TrainingMemory {
  if (method === 'full') {
    const trainableBytes = totalParams * TRAINABLE_BYTES_PER_PARAM;
    return { trainable: totalParams, frozenBytes: 0, trainableBytes, total: trainableBytes };
  }
  const frozenBytes = totalParams * (method === 'lora' ? 2 : 4.5 / 8);
  const trainableBytes = adapterParams * TRAINABLE_BYTES_PER_PARAM;
  return { trainable: adapterParams, frozenBytes, trainableBytes, total: frozenBytes + trainableBytes };
}
