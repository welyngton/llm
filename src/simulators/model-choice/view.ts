/**
 * Simulador "LLM ou SLM?": checklist de requisitos → recomendação.
 */
import { h, replaceChildren, simFrame } from '../../lib/dom';
import { CRITERIA, recommend } from './choice';

export function createModelChoiceSimulator(): HTMLElement {
  const selected = new Set<string>();
  const result = h('div', { class: 'verdict' });

  function render() {
    const r = recommend(selected);
    // Ponteiro de −10 (LLM) a +10 (SLM) mapeado para 0–100%.
    const pos = Math.max(0, Math.min(100, 50 + r.score * 5));
    replaceChildren(
      result,
      h('div', { class: 'scale' },
        h('span', {}, 'LLM'),
        h('div', { class: 'scale-track' }, h('div', { class: 'scale-pointer', style: `left:${pos}%` })),
        h('span', {}, 'SLM')),
      h('p', {}, h('strong', {}, `Recomendação: ${r.verdict}. `), r.text),
    );
  }

  const list = h(
    'div',
    { class: 'checklist' },
    CRITERIA.map((c) => {
      const box = h('input', { type: 'checkbox' });
      box.addEventListener('change', () => {
        if (box.checked) selected.add(c.id);
        else selected.delete(c.id);
        render();
      });
      return h(
        'label',
        { class: 'check-card' },
        box,
        h('span', {}, h('strong', {}, c.label), h('small', {}, `${c.weight > 0 ? 'Favorece SLM' : 'Favorece LLM'} · ${c.why}`)),
      );
    }),
  );

  render();

  return simFrame(
    'LLM ou SLM? Qual escolher',
    'Marque o que o seu projeto precisa e veja para que lado a balança pende.',
    list,
    result,
  );
}
