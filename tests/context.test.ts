import { describe, expect, it } from 'vitest';
import { estimateTokens, planContext, SAMPLE_CONVERSATION } from '../src/simulators/context/context';

describe('janela de contexto', () => {
  it('estima ~4 caracteres por token', () => {
    expect(estimateTokens('abcdefgh')).toBe(2);
  });

  it('janela grande inclui tudo', () => {
    const plan = planContext(SAMPLE_CONVERSATION, 100_000, 0);
    expect(plan.included.every(Boolean)).toBe(true);
  });

  it('janela pequena mantém o sistema e as mais recentes, esquecendo as antigas', () => {
    const plan = planContext(SAMPLE_CONVERSATION, 120, 0);
    expect(plan.included[0]).toBe(true); // sistema
    expect(plan.included[SAMPLE_CONVERSATION.length - 1]).toBe(true); // mais recente
    expect(plan.included[1]).toBe(false); // fato antigo esquecido
    expect(plan.used).toBeLessThanOrEqual(120);
  });

  it('mensagens incluídas são contíguas a partir da mais recente', () => {
    const plan = planContext(SAMPLE_CONVERSATION, 200, 32);
    const userMsgs = plan.included.slice(1);
    const firstIncluded = userMsgs.indexOf(true);
    expect(userMsgs.slice(firstIncluded).every(Boolean)).toBe(true);
  });
});
