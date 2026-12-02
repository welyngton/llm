import { describe, expect, it } from 'vitest';
import { buildIndex, buildPrompt, search, SAMPLE_DOCS, terms } from '../src/simulators/rag/rag';
import {
  cloneCounts, FINETUNE_BASE_CORPUS, FINETUNE_DOMAIN_CORPUS, predictNext, trainBigrams,
} from '../src/simulators/next-word/bigram';
import { recommend } from '../src/simulators/model-choice/choice';

describe('RAG', () => {
  const index = buildIndex(SAMPLE_DOCS);

  it('normaliza acentos e remove palavras vazias', () => {
    expect(terms('Vocês têm opções sem glúten?')).toEqual(['voce', 'opcoe', 'gluten']);
  });

  it('encontra o documento certo', () => {
    expect(search(index, 'Quanto custa a entrega?')[0]!.doc.id).toBe('entrega');
    expect(search(index, 'Tem opção sem glúten?')[0]!.doc.id).toBe('gluten');
    expect(search(index, 'abre no domingo?')[0]!.doc.id).toBe('horario');
  });

  it('o prompt inclui o contexto e a pergunta', () => {
    const p = buildPrompt('Pergunta X', [SAMPLE_DOCS[0]!]);
    expect(p).toContain(SAMPLE_DOCS[0]!.text);
    expect(p).toContain('Pergunta X');
  });
});

describe('bigramas e ajuste fino', () => {
  it('ajuste fino muda a palavra mais provável depois de "banco"', () => {
    const base = trainBigrams(FINETUNE_BASE_CORPUS);
    const tuned = trainBigrams(FINETUNE_DOMAIN_CORPUS, 5, cloneCounts(base));
    expect(predictNext(base, 'banco')[0]!.word).toBe('de'); // "banco de madeira"
    expect(['aprovou', 'digital']).toContain(predictNext(tuned, 'banco')[0]!.word);
    // o modelo base não foi alterado
    expect(predictNext(base, 'banco')[0]!.word).toBe('de'); // "banco de madeira"
  });
});

describe('LLM vs SLM', () => {
  it('requisitos de dispositivo e offline levam a SLM', () => {
    expect(recommend(new Set(['offline', 'device'])).verdict).toBe('SLM');
  });
  it('raciocínio e conhecimento amplo levam a LLM', () => {
    expect(recommend(new Set(['reasoning', 'broad'])).verdict).toBe('LLM');
  });
});
