/**
 * Quiz de revisão: perguntas de múltipla escolha com explicação imediata.
 */
import { h, replaceChildren, simFrame } from '../../lib/dom';
import { QUESTIONS } from './questions';

export function createQuizSimulator(): HTMLElement {
  const answers = new Map<number, number>(); // pergunta → opção escolhida
  const score = h('p', { class: 'quiz-score' });

  function updateScore() {
    const correct = [...answers].filter(([q, a]) => QUESTIONS[q]!.answer === a).length;
    score.textContent = `Você respondeu ${answers.size} de ${QUESTIONS.length} · acertos: ${correct}`;
  }

  const items = QUESTIONS.map((q, qi) => {
    const feedback = h('div', { class: 'quiz-feedback' });
    const buttons = q.options.map((opt, oi) =>
      h('button', {
        class: 'quiz-option',
        onclick: () => {
          if (answers.has(qi)) return; // uma tentativa por pergunta
          answers.set(qi, oi);
          buttons.forEach((b, bi) => {
            b.disabled = true;
            if (bi === q.answer) b.classList.add('correct');
            else if (bi === oi) b.classList.add('wrong');
          });
          replaceChildren(
            feedback,
            h('strong', {}, oi === q.answer ? 'Correto! ' : 'Não foi dessa vez. '),
            q.explanation,
            ' ',
            h('a', { href: `#/${q.lesson}` }, 'Rever lição →'),
          );
          updateScore();
        },
      }, opt),
    );
    return h('li', { class: 'quiz-item' }, h('p', { class: 'quiz-q' }, q.question), h('div', { class: 'quiz-options' }, buttons), feedback);
  });

  updateScore();
  return simFrame('Quiz de revisão', 'Uma tentativa por pergunta. A explicação aparece logo depois da resposta.', h('ol', { class: 'quiz' }, items), score);
}
