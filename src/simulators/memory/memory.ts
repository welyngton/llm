/**
 * Cálculos de memória de um modelo de linguagem.
 *
 * Memória total ≈ pesos + KV cache (+ uma folga para ativações e o runtime).
 *
 *  - Pesos:    nº de parâmetros × bits por parâmetro ÷ 8
 *  - KV cache: guarda "chaves" e "valores" de cada token já processado,
 *              em cada camada, para não recalcular tudo a cada novo token:
 *              2 (K e V) × camadas × tokens de contexto × dimensão KV × bytes
 */

/** Formatos numéricos comuns para armazenar pesos. */
export interface Precision {
  id: string;
  label: string;
  /** Bits efetivos por parâmetro (inclui o custo das escalas em formatos quantizados). */
  bits: number;
}

export const PRECISIONS: Precision[] = [
  { id: 'fp32', label: 'FP32 (32 bits)', bits: 32 },
  { id: 'fp16', label: 'FP16 / BF16 (16 bits)', bits: 16 },
  { id: 'int8', label: 'INT8 (8 bits)', bits: 8.5 },
  { id: 'q5', label: 'Q5 (5 bits)', bits: 5.5 },
  { id: 'int4', label: 'INT4 / Q4 (4 bits)', bits: 4.5 },
  { id: 'q3', label: 'Q3 (3 bits)', bits: 3.5 },
  { id: 'q2', label: 'Q2 (2 bits)', bits: 2.6 },
];

/**
 * Configurações "típicas" (aproximadas) de modelos de vários tamanhos.
 * Não representam nenhum modelo específico; servem para ordens de grandeza.
 * `kvDim` = nº de cabeças KV × dimensão por cabeça (com GQA, bem menor que a
 * dimensão oculta do modelo).
 */
export interface ModelPreset {
  id: string;
  label: string;
  params: number;
  layers: number;
  kvDim: number;
  /** Dimensão oculta (largura) do modelo. */
  hidden: number;
}

export const MODEL_PRESETS: ModelPreset[] = [
  { id: '0.5b', label: 'SLM minúsculo · 0,5 bi', params: 0.5e9, layers: 24, kvDim: 128, hidden: 896 },
  { id: '1b', label: 'SLM · 1 bi', params: 1.2e9, layers: 16, kvDim: 512, hidden: 2048 },
  { id: '3b', label: 'SLM · 3 bi', params: 3.2e9, layers: 28, kvDim: 1024, hidden: 3072 },
  { id: '8b', label: 'Médio · 8 bi', params: 8e9, layers: 32, kvDim: 1024, hidden: 4096 },
  { id: '14b', label: 'Médio · 14 bi', params: 14e9, layers: 48, kvDim: 1024, hidden: 5120 },
  { id: '70b', label: 'LLM grande · 70 bi', params: 70e9, layers: 80, kvDim: 1024, hidden: 8192 },
  { id: '400b', label: 'LLM gigante · 400 bi', params: 405e9, layers: 126, kvDim: 1024, hidden: 16384 },
];

/** Bytes ocupados pelos pesos. */
export function weightsBytes(params: number, bitsPerParam: number): number {
  return (params * bitsPerParam) / 8;
}

/** Bytes ocupados pelo KV cache. */
export function kvCacheBytes(layers: number, kvDim: number, contextTokens: number, bytesPerValue = 2): number {
  return 2 * layers * contextTokens * kvDim * bytesPerValue;
}

/** Folga para ativações, buffers e o próprio runtime (estimativa simples). */
export const OVERHEAD_FRACTION = 0.1;

export interface MemoryEstimate {
  weights: number;
  kvCache: number;
  overhead: number;
  total: number;
}

export function estimateMemory(model: ModelPreset, precision: Precision, contextTokens: number): MemoryEstimate {
  const weights = weightsBytes(model.params, precision.bits);
  const kvCache = kvCacheBytes(model.layers, model.kvDim, contextTokens);
  const overhead = (weights + kvCache) * OVERHEAD_FRACTION;
  return { weights, kvCache, overhead, total: weights + kvCache + overhead };
}

/** Dispositivos de referência (memória disponível para o modelo). */
export const DEVICES: { label: string; bytes: number }[] = [
  { label: 'Celular (8 GB)', bytes: 8 * 1024 ** 3 },
  { label: 'Notebook (16 GB)', bytes: 16 * 1024 ** 3 },
  { label: 'GPU de jogos (24 GB)', bytes: 24 * 1024 ** 3 },
  { label: 'Workstation (64 GB)', bytes: 64 * 1024 ** 3 },
  { label: 'GPU de datacenter (80 GB)', bytes: 80 * 1024 ** 3 },
  { label: 'Servidor com 8 GPUs (640 GB)', bytes: 640 * 1024 ** 3 },
];
