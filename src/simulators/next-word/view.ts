/**
 * Simulador "Prever a próxima palavra": o usuário monta uma frase escolhendo,
 * a cada passo, uma das palavras que o modelo de brinquedo considera
 * prováveis — exatamente o laço de geração de um LLM (autorregressivo).
 */
import { h, replaceChildren, simFrame } from '../../lib/dom';
import { pct } from '../../lib/format';
import { createRng } from '../../lib/random';
import { GENERAL_CORPUS, predictNext, trainBigrams, type Prediction } from './bigram';

const START = ['o'];

export function createNextWordSimulator(): HTMLElement {
  const model = trainBigrams(GENERAL_CORPUS);
  const rng = createRng(Date.now() % 100000);
  let sentence = [...START];

  const sentenceBox = h('p', { class: 'sentence' });
  const options = h('div', { class: 'bars' });

  function choose(word: string) {
    sentence.push(word);
    render();
  }

  function sample(preds: Prediction[]) {
    let r = rng();
    for (const p of preds) {
      r -= p.prob;
      if (r <= 0) return choose(p.word);
    }
    choose(preds[preds.length - 1]!.word);
  }

  function render() {
    const last = sentence[sentence.length - 1]!;
    const preds = predictNext(model, last, 6);
    replaceChildren(sentenceBox, sentence.join(' ').replace(/ ([.,!?])/g, '$1'), h('span', { class: 'cursor' }, '▍'));
    replaceChildren(
      options,
      h('p', { class: 'muted' }, `Depois de "${last}", o modelo acha provável:`),
      preds.length === 0
        ? h('p', {}, 'O modelo nunca viu nada depois desta palavra no treino. Recomece!')
        : preds.map((p) =>
            h(
              'button',
              { class: 'bar-row as-button', onclick: () => choose(p.word), title: 'Escolher esta palavra' },
              h('span', { class: 'bar-label' }, p.word),
              h('div', { class: 'bar-track' }, h('div', { class: 'bar final', style: `width:${p.prob * 100}%` })),
              h('span', { class: 'bar-value' }, pct(p.prob, 0)),
            ),
          ),
      h(
        'div',
        { class: 'buttons' },
        preds.length ? h('button', { class: 'btn', onclick: () => choose(preds[0]!.word) }, 'Escolher a mais provável') : null,
        preds.length ? h('button', { class: 'btn secondary', onclick: () => sample(preds) }, 'Sortear pela probabilidade') : null,
        h('button', { class: 'btn ghost', onclick: () => { sentence = [...START]; render(); } }, 'Recomeçar'),
      ),
    );
  }

  render();

  return simFrame(
    'Prever a próxima palavra',
    'Este é um modelo de linguagem de brinquedo, treinado com oito frases simples. Ele só olha a última palavra. Clique nas opções para escrever uma frase, uma palavra por vez — é assim, em laço, que um LLM gera texto.',
    sentenceBox,
    options,
  );
}
