/**
 * Jogo "Pense como um LLM": abertura interativa da página inicial.
 * O visitante tenta adivinhar a próxima palavra, e então vê as
 * probabilidades que um modelo de linguagem daria — a ideia central de
 * um LLM, sentida em poucos segundos.
 */
import { h, replaceChildren } from '../../lib/dom';
import { pct } from '../../lib/format';
import { finalScore, othersProb, ROUNDS } from './rounds';

/** Embaralha de forma determinística (para a opção certa não ser sempre a 1ª). */
function shuffled<T>(items: T[], seed: number): T[] {
  return items
    .map((item, i) => ({ item, key: Math.sin(seed * 97 + i * 13.7) }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.item);
}

export function createHeroGame(): HTMLElement {
  let round = 0;
  let chosen: number[] = []; // probabilidade de cada palavra escolhida
  const stage = h('div', { class: 'hero-stage', 'aria-live': 'polite' });

  function progressDots() {
    return h(
      'div',
      { class: 'hero-dots', 'aria-label': `Rodada ${Math.min(round + 1, ROUNDS.length)} de ${ROUNDS.length}` },
      ROUNDS.map((_, i) => h('span', { class: `dot ${i < round ? 'done' : i === round ? 'now' : ''}` })),
    );
  }

  function showQuestion() {
    const r = ROUNDS[round]!;
    replaceChildren(
      stage,
      progressDots(),
      h('p', { class: 'hero-prompt' }, r.prompt, ' ', h('span', { class: 'blank' }, '_____')),
      h('p', { class: 'hero-ask' }, 'Qual palavra vem a seguir?'),
      h(
        'div',
        { class: 'hero-options' },
        shuffled(r.options, round).map((o) =>
          h('button', { class: 'hero-option', onclick: () => showAnswer(o.word) }, o.word),
        ),
      ),
    );
  }

  function showAnswer(word: string) {
    const r = ROUNDS[round]!;
    const pick = r.options.find((o) => o.word === word)!;
    chosen.push(pick.prob);
    const best = r.options[0]!;
    const rows = [...r.options, { word: 'outros tokens', prob: othersProb(r) }];
    const isLast = round === ROUNDS.length - 1;
    replaceChildren(
      stage,
      progressDots(),
      h('p', { class: 'hero-prompt' }, r.prompt, ' ', h('span', { class: 'filled' }, word)),
      h(
        'p',
        { class: 'hero-verdict' },
        word === best.word
          ? `Você pensou igual ao modelo! Ele daria ${pct(pick.prob, 0)} de chance para "${word}".`
          : `O modelo daria só ${pct(pick.prob, pick.prob < 0.01 ? 2 : 0)} para "${word}". A favorita dele é "${best.word}".`,
      ),
      h(
        'div',
        { class: 'bars hero-bars' },
        rows.map((o) =>
          h(
            'div',
            { class: `bar-row ${o.word === word ? 'picked' : ''}` },
            h('span', { class: 'bar-label' }, o.word),
            h('div', { class: 'bar-track' }, h('div', { class: 'bar final', style: `width:${Math.max(o.prob * 100, 0.6)}%` })),
            h('span', { class: 'bar-value' }, pct(o.prob, o.prob < 0.01 ? 2 : 0)),
          ),
        ),
      ),
      h('p', { class: 'hero-insight' }, r.insight),
      h(
        'button',
        { class: 'btn', onclick: () => { round++; if (isLast) showEnd(); else showQuestion(); } },
        isLast ? 'Ver meu resultado' : 'Próxima frase →',
      ),
    );
  }

  function showEnd() {
    const score = finalScore(chosen);
    replaceChildren(
      stage,
      progressDots(),
      h('p', { class: 'hero-score' }, h('strong', {}, `${score}%`), ' de sintonia com o modelo'),
      h(
        'p',
        { class: 'hero-end' },
        'Você acabou de fazer, cinco vezes, exatamente o que um LLM faz: olhar para o texto e estimar a próxima palavra. ',
        'Um modelo real repete isso dezenas de vezes por segundo, escolhendo entre dezenas de milhares de tokens possíveis, para escrever cada resposta.',
      ),
      h(
        'div',
        { class: 'buttons' },
        h('a', { class: 'btn', href: '#/o-que-e-llm' }, 'Entender como isso funciona →'),
        h('button', { class: 'btn ghost', onclick: () => { round = 0; chosen = []; showQuestion(); } }, 'Jogar de novo'),
      ),
    );
  }

  showQuestion();

  return h(
    'section',
    { class: 'hero', 'aria-label': 'Jogo: pense como um LLM' },
    h('p', { class: 'hero-kicker' }, 'Jogo rápido · 5 frases'),
    h('h1', { class: 'hero-title' }, 'Pense como um LLM'),
    h('p', { class: 'hero-sub' }, 'Todo modelo de linguagem faz uma única coisa: adivinhar a próxima palavra. Consegue fazer melhor que ele?'),
    stage,
    h('small', { class: 'hero-note' }, 'Probabilidades ilustrativas, no estilo do que um modelo real preveria.'),
  );
}
