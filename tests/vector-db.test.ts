import { describe, expect, it } from 'vitest';
import { buildStore, cosine, embed, exactSearch, ivfSearch, recall, SAMPLE_TEXTS, vectorStorageBytes } from '../src/simulators/vector-db/vectors';
import { finalScore, othersProb, ROUNDS } from '../src/simulators/hero-game/rounds';

describe('embeddings de brinquedo', () => {
  it('sinônimos têm embeddings muito parecidos', () => {
    expect(cosine(embed('cão').vector, embed('cachorro').vector)).toBeCloseTo(1);
    expect(cosine(embed('cão').vector, embed('pizza').vector)).toBeCloseTo(0);
  });
  it('embeddings são unitários', () => {
    const v = embed('meu cão gosta de pizza').vector;
    expect(Math.hypot(...v)).toBeCloseTo(1);
  });
  it('texto sem palavras conhecidas vira vetor zero', () => {
    expect(embed('xyz abc').known).toEqual([]);
  });
});

describe('banco vetorial', () => {
  const store = buildStore(SAMPLE_TEXTS);

  it('encontra por significado, sem palavras em comum', () => {
    const top = exactSearch(store, embed('alguém invadiu minha conta').vector, 1).hits[0]!;
    expect(top.doc.text).toContain('senha');
  });

  it('busca exata compara com todos os documentos', () => {
    expect(exactSearch(store, embed('cão').vector, 3).comparisons).toBe(SAMPLE_TEXTS.length);
  });

  it('IVF com todos os clusters equivale à busca exata', () => {
    const q = embed('quero viajar gastando pouco').vector;
    const exact = exactSearch(store, q, 3);
    expect(recall(exact, ivfSearch(store, q, 3, 8))).toBe(1);
  });

  it('IVF com 1 cluster faz menos comparações', () => {
    const q = embed('meu cão está com febre').vector;
    expect(ivfSearch(store, q, 3, 1).comparisons).toBeLessThan(SAMPLE_TEXTS.length);
  });

  it('calcula o espaço dos vetores', () => {
    expect(vectorStorageBytes(1000, 1536, 4)).toBe(6_144_000);
  });
});

describe('jogo da página inicial', () => {
  it('cada rodada soma no máximo 100%', () => {
    for (const r of ROUNDS) expect(othersProb(r)).toBeGreaterThanOrEqual(0);
  });
  it('a primeira opção é a favorita do modelo', () => {
    for (const r of ROUNDS) expect(Math.max(...r.options.map((o) => o.prob))).toBe(r.options[0]!.prob);
  });
  it('nota é a média das probabilidades', () => {
    expect(finalScore([0.5, 1])).toBe(75);
  });
});
