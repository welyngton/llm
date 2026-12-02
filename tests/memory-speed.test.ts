import { describe, expect, it } from 'vitest';
import { kvCacheBytes, weightsBytes } from '../src/simulators/memory/memory';
import { estimateDecodeTps, totalResponseSeconds } from '../src/simulators/speed/speed';
import { loraParams, trainingMemory } from '../src/simulators/finetuning/lora';

describe('memória', () => {
  it('8 bilhões em 16 bits = 16 GB', () => {
    expect(weightsBytes(8e9, 16)).toBe(16e9);
  });
  it('KV cache = 2 × camadas × contexto × dimensão × bytes', () => {
    expect(kvCacheBytes(2, 4, 10, 2)).toBe(2 * 2 * 10 * 4 * 2);
  });
});

describe('velocidade', () => {
  it('tokens/s ≈ banda ÷ tamanho do modelo', () => {
    expect(estimateDecodeTps(4e9, 400, 1)).toBe(100);
  });
  it('tempo total = TTFT + tokens/tps', () => {
    expect(totalResponseSeconds(0.5, 100, 50)).toBe(2.5);
  });
});

describe('LoRA', () => {
  it('conta 2·d·r por matriz', () => {
    expect(loraParams(100, 2, 8, 4)).toBe(2 * 4 * 2 * 100 * 8);
  });
  it('LoRA usa muito menos memória que ajuste completo', () => {
    const adapters = loraParams(4096, 32, 16, 4);
    expect(trainingMemory('lora', 8e9, adapters).total).toBeLessThan(trainingMemory('full', 8e9, adapters).total / 5);
    expect(trainingMemory('qlora', 8e9, adapters).total).toBeLessThan(trainingMemory('lora', 8e9, adapters).total);
  });
});
