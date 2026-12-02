import { describe, expect, it } from 'vitest';
import { buildVocab, encode, preTokenize, trainBPE } from '../src/simulators/tokenizer/bpe';

describe('BPE', () => {
  it('pré-tokeniza mantendo o espaço grudado na palavra', () => {
    expect(preTokenize('o gato, dormiu')).toEqual(['o', ' gato', ',', ' dormiu']);
  });

  it('sem merges, cada caractere é um token', () => {
    expect(encode('abc', [])).toEqual(['a', 'b', 'c']);
  });

  it('aprende primeiro o par mais frequente', () => {
    const merges = trainBPE('aaa aaa', 1);
    expect(merges[0]).toEqual(['a', 'a']);
  });

  it('a tokenização sempre reconstrói o texto original', () => {
    const corpus = 'o modelo de linguagem prevê o próximo token do texto';
    const merges = trainBPE(corpus, 50);
    const text = 'O modelo prevê tokens! Paralelepípedo.';
    expect(encode(text, merges).join('')).toBe(text);
  });

  it('mais merges nunca aumentam o número de tokens', () => {
    const corpus = 'o modelo de linguagem prevê o próximo token do texto '.repeat(5);
    const few = encode(corpus, trainBPE(corpus, 5)).length;
    const many = encode(corpus, trainBPE(corpus, 60)).length;
    expect(many).toBeLessThanOrEqual(few);
  });

  it('o vocabulário tem ids únicos', () => {
    const corpus = 'banana banana';
    const vocab = buildVocab(corpus, trainBPE(corpus, 10));
    expect(new Set(vocab.values()).size).toBe(vocab.size);
  });
});
