/**
 * Quantização de pesos, versão didática.
 *
 * Quantizar = representar números reais (ex.: FP16) com poucos níveis
 * inteiros (ex.: 16 níveis em 4 bits). Usamos a forma mais simples, a
 * quantização simétrica "absmax" por bloco:
 *
 *   escala = max(|x| no bloco) ÷ (2^(bits−1) − 1)
 *   q      = arredonda(x ÷ escala)          ← inteiro guardado
 *   x'     = q × escala                     ← valor reconstruído
 *
 * Cada bloco guarda sua própria escala; blocos menores = escalas mais
 * ajustadas = menos erro (mas um pouco mais de memória para as escalas).
 */

export interface QuantizationResult {
  /** Inteiros quantizados. */
  q: number[];
  /** Valores reconstruídos (dequantizados). */
  dequantized: number[];
  /** Escala de cada bloco. */
  scales: number[];
  /** Erro quadrático médio entre original e reconstruído. */
  mse: number;
  /** Bits efetivos por peso, contando as escalas (FP16 = 16 bits cada). */
  effectiveBits: number;
}

/**
 * Quantiza `values` com `bits` bits, em blocos de `blockSize` elementos.
 * @param bits entre 2 e 8
 */
export function quantize(values: readonly number[], bits: number, blockSize: number): QuantizationResult {
  const qmax = 2 ** (bits - 1) - 1; // ex.: 4 bits → inteiros de −7 a 7
  const q: number[] = [];
  const dequantized: number[] = [];
  const scales: number[] = [];

  for (let start = 0; start < values.length; start += blockSize) {
    const block = values.slice(start, start + blockSize);
    const absmax = Math.max(...block.map(Math.abs));
    const scale = absmax === 0 ? 1 : absmax / qmax;
    scales.push(scale);
    for (const x of block) {
      const qi = Math.max(-qmax, Math.min(qmax, Math.round(x / scale)));
      q.push(qi);
      dequantized.push(qi * scale);
    }
  }

  const mse = values.reduce((sum, x, i) => sum + (x - dequantized[i]!) ** 2, 0) / Math.max(1, values.length);
  const effectiveBits = bits + (16 * scales.length) / Math.max(1, values.length);
  return { q, dequantized, scales, mse, effectiveBits };
}

/** Relação sinal-ruído (dB): quanto maior, mais fiel a reconstrução. */
export function snrDb(original: readonly number[], mse: number): number {
  const power = original.reduce((s, x) => s + x * x, 0) / Math.max(1, original.length);
  return mse === 0 ? Infinity : 10 * Math.log10(power / mse);
}
