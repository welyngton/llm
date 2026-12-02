/**
 * Simulador "Temperatura, top-k e top-p": mostra a distribuição de
 * probabilidades do próximo token e como cada parâmetro a altera.
 * Permite sortear 1 ou 100 vezes para "sentir" a variabilidade.
 */
import { h, replaceChildren, select, simFrame, slider } from '../../lib/dom';
import { pct } from '../../lib/format';
import { createRng } from '../../lib/random';
import { finalDistribution, sampleIndex, softmax, SAMPLING_PROMPTS, type SamplingParams } from './sampling';

export function createSamplingSimulator(): HTMLElement {
  const params: SamplingParams = { temperature: 1, topK: 10, topP: 1 };
  let promptIndex = 0;
  let rng = createRng(42);
  let counts: number[] = [];
  let lastPick: number | null = null;

  const bars = h('div', { class: 'bars' });
  const output = h('p', { class: 'sample-output' });

  const current = () => SAMPLING_PROMPTS[promptIndex]!;

  function resetCounts() {
    counts = current().candidates.map(() => 0);
    lastPick = null;
  }

  function render() {
    const { prompt, candidates } = current();
    const logits = candidates.map((c) => c.logit);
    const base = softmax(logits, 1); // referência: T = 1, sem filtros
    const final = finalDistribution(logits, params);
    const total = counts.reduce((a, b) => a + b, 0);

    replaceChildren(
      bars,
      h(
        'div',
        { class: 'bar-legend' },
        h('span', { class: 'swatch base' }), ' original (T = 1, sem filtros) ',
        h('span', { class: 'swatch final' }), ' após seus ajustes',
        total > 0 ? [h('span', { class: 'swatch drawn' }), ` sorteados (${total})`] : null,
      ),
      candidates.map((c, i) =>
        h(
          'div',
          { class: `bar-row ${final[i] === 0 ? 'cut' : ''} ${lastPick === i ? 'picked' : ''}` },
          h('span', { class: 'bar-label' }, c.token),
          h(
            'div',
            { class: 'bar-track' },
            h('div', { class: 'bar base', style: `width:${base[i]! * 100}%` }),
            h('div', { class: 'bar final', style: `width:${final[i]! * 100}%` }),
            total > 0 ? h('div', { class: 'bar drawn', style: `width:${(counts[i]! / total) * 100}%` }) : null,
          ),
          h('span', { class: 'bar-value' }, final[i] === 0 ? 'cortado' : pct(final[i]!)),
        ),
      ),
    );

    replaceChildren(
      output,
      h('span', { class: 'muted' }, prompt, ' '),
      lastPick === null ? h('span', { class: 'muted' }, '…') : h('mark', {}, candidates[lastPick]!.token),
    );
  }

  function draw(times: number) {
    const final = finalDistribution(current().candidates.map((c) => c.logit), params);
    for (let i = 0; i < times; i++) {
      lastPick = sampleIndex(final, rng);
      counts[lastPick]! += 1;
    }
    render();
  }

  const onParam = (key: keyof SamplingParams) => (v: number) => {
    params[key] = v;
    resetCounts();
    render();
  };

  const controls = h(
    'div',
    { class: 'controls' },
    select(
      'Frase inicial',
      SAMPLING_PROMPTS.map((p, i) => ({ value: String(i), label: `"${p.prompt}…"` })),
      '0',
      (v) => {
        promptIndex = Number(v);
        resetCounts();
        render();
      },
    ),
    slider({
      label: 'Temperatura:', min: 0, max: 2, step: 0.05, value: params.temperature,
      format: (v) => (v === 0 ? '0 (guloso)' : v.toFixed(2)),
      hint: 'Baixa = previsível. Alta = criativa (e mais sujeita a erros).',
      onInput: onParam('temperature'),
    }).el,
    slider({
      label: 'Top-k:', min: 1, max: 10, step: 1, value: params.topK,
      hint: 'Considera só os k tokens mais prováveis.',
      onInput: onParam('topK'),
    }).el,
    slider({
      label: 'Top-p:', min: 0.05, max: 1, step: 0.05, value: params.topP,
      format: (v) => v.toFixed(2),
      hint: 'Considera o menor grupo de tokens que soma p de probabilidade.',
      onInput: onParam('topP'),
    }).el,
  );

  const buttons = h(
    'div',
    { class: 'buttons' },
    h('button', { class: 'btn', onclick: () => draw(1) }, 'Sortear 1 token'),
    h('button', { class: 'btn secondary', onclick: () => draw(100) }, 'Sortear 100 vezes'),
    h('button', {
      class: 'btn ghost',
      onclick: () => {
        rng = createRng(42);
        resetCounts();
        render();
      },
    }, 'Limpar'),
  );

  resetCounts();
  render();

  return simFrame(
    'Temperatura, top-k e top-p',
    'O modelo atribui uma pontuação a cada token possível. Os parâmetros de amostragem decidem como essas pontuações viram um sorteio. Mexa nos controles e sorteie várias vezes para ver o efeito.',
    controls,
    output,
    buttons,
    bars,
  );
}
