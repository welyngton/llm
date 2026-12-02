import { describe, expect, it } from 'vitest';
import { quantize } from '../src/simulators/quantization/quantization';

describe('quantização', () => {
  const values = Array.from({ length: 64 }, (_, i) => Math.sin(i) * 0.1);

  it('inteiros ficam no intervalo permitido', () => {
    const { q } = quantize(values, 4, 64);
    expect(Math.max(...q)).toBeLessThanOrEqual(7);
    expect(Math.min(...q)).toBeGreaterThanOrEqual(-7);
  });

  it('mais bits = menos erro', () => {
    expect(quantize(values, 8, 64).mse).toBeLessThan(quantize(values, 4, 64).mse);
    expect(quantize(values, 4, 64).mse).toBeLessThan(quantize(values, 2, 64).mse);
  });

  it('blocos menores reduzem o erro quando há outlier', () => {
    const withOutlier = values.slice();
    withOutlier[5] = 2;
    expect(quantize(withOutlier, 4, 8).mse).toBeLessThan(quantize(withOutlier, 4, 64).mse);
  });

  it('conta o custo das escalas nos bits efetivos', () => {
    expect(quantize(values, 4, 32).effectiveBits).toBeCloseTo(4 + 16 / 32);
  });
});
