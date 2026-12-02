import { describe, expect, it } from 'vitest';
import { finalDistribution, sampleIndex, softmax, topK, topP } from '../src/simulators/sampling/sampling';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('amostragem', () => {
  it('softmax soma 1 e preserva a ordem', () => {
    const p = softmax([2, 1, 0], 1);
    expect(sum(p)).toBeCloseTo(1);
    expect(p[0]).toBeGreaterThan(p[1]!);
  });

  it('temperatura 0 é gulosa', () => {
    expect(softmax([1, 3, 2], 0)).toEqual([0, 1, 0]);
  });

  it('temperatura baixa concentra e alta espalha a probabilidade', () => {
    const logits = [2, 1, 0];
    expect(softmax(logits, 0.5)[0]).toBeGreaterThan(softmax(logits, 1)[0]!);
    expect(softmax(logits, 2)[0]).toBeLessThan(softmax(logits, 1)[0]!);
  });

  it('top-k mantém só os k maiores', () => {
    const p = topK([0.5, 0.3, 0.2], 2);
    expect(p[2]).toBe(0);
    expect(sum(p)).toBeCloseTo(1);
  });

  it('top-p mantém o menor grupo que atinge p', () => {
    const p = topP([0.5, 0.3, 0.2], 0.7);
    expect(p).toEqual([0.5 / 0.8, 0.3 / 0.8, 0]);
    expect(topP([0.9, 0.1], 0.5)).toEqual([1, 0]);
  });

  it('pipeline completo soma 1', () => {
    expect(sum(finalDistribution([3, 2, 1, 0], { temperature: 0.8, topK: 3, topP: 0.9 }))).toBeCloseTo(1);
  });

  it('sorteio respeita as probabilidades', () => {
    expect(sampleIndex([0, 1, 0], () => 0.5)).toBe(1);
    expect(sampleIndex([0.5, 0.5], () => 0.99)).toBe(1);
    expect(sampleIndex([0.5, 0.5], () => 0.1)).toBe(0);
  });
});
