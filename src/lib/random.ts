/**
 * Gerador de números pseudoaleatórios com semente (algoritmo mulberry32).
 *
 * Usamos semente para que os simuladores sejam reprodutíveis: com a mesma
 * semente, o mesmo "sorteio" acontece — útil para comparar efeitos de um
 * parâmetro (ex.: temperatura) mantendo o resto igual.
 */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Amostra de uma distribuição normal padrão (Box–Muller). */
export function normal(rng: () => number): number {
  let u = 0;
  while (u === 0) u = rng();
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
