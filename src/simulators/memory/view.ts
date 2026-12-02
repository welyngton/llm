/**
 * Simulador "Quanto de memória o modelo precisa?": escolha tamanho,
 * precisão (quantização) e contexto e veja se cabe em cada dispositivo.
 */
import { h, replaceChildren, select, simFrame, slider, stat } from '../../lib/dom';
import { bytes, compact } from '../../lib/format';
import { DEVICES, estimateMemory, MODEL_PRESETS, PRECISIONS } from './memory';

export function createMemorySimulator(): HTMLElement {
  let modelId = '8b';
  let precisionId = 'fp16';
  let context = 8192;

  const statsBox = h('div', { class: 'stats' });
  const breakdown = h('div', { class: 'meter' });
  const devices = h('div', { class: 'devices' });

  function render() {
    const model = MODEL_PRESETS.find((m) => m.id === modelId)!;
    const precision = PRECISIONS.find((p) => p.id === precisionId)!;
    const est = estimateMemory(model, precision, context);

    replaceChildren(
      statsBox,
      stat('Parâmetros', compact(model.params)),
      stat('Pesos', bytes(est.weights)),
      stat('KV cache', bytes(est.kvCache)),
      stat('Folga (~10%)', bytes(est.overhead)),
      stat('Total estimado', bytes(est.total), 'highlight'),
    );

    replaceChildren(
      breakdown,
      h('div', { class: 'seg weights', style: `width:${(est.weights / est.total) * 100}%`, title: 'Pesos' }, 'pesos'),
      h('div', { class: 'seg kv', style: `width:${(est.kvCache / est.total) * 100}%`, title: 'KV cache' }, est.kvCache / est.total > 0.08 ? 'KV' : ''),
      h('div', { class: 'seg overhead', style: `width:${(est.overhead / est.total) * 100}%`, title: 'Folga' }),
    );

    replaceChildren(
      devices,
      DEVICES.map((d) => {
        const fits = est.total <= d.bytes;
        return h(
          'div',
          { class: `device ${fits ? 'fits' : 'nofit'}` },
          h('span', { class: 'device-icon', 'aria-hidden': 'true' }, fits ? '✔' : '✖'),
          h('span', {}, d.label),
          h('small', {}, fits ? `sobra ${bytes(d.bytes - est.total)}` : `faltam ${bytes(est.total - d.bytes)}`),
        );
      }),
    );
  }

  const controls = h(
    'div',
    { class: 'controls' },
    select('Tamanho do modelo', MODEL_PRESETS.map((m) => ({ value: m.id, label: m.label })), modelId, (v) => {
      modelId = v;
      render();
    }),
    select('Precisão dos pesos', PRECISIONS.map((p) => ({ value: p.id, label: p.label })), precisionId, (v) => {
      precisionId = v;
      render();
    }),
    slider({
      label: 'Contexto usado:', min: 10, max: 17, step: 1, value: Math.log2(context),
      format: (v) => `${compact(2 ** v, 0)} tokens`,
      hint: 'Quanto mais longo o contexto, maior o KV cache.',
      onInput: (v) => {
        context = 2 ** v;
        render();
      },
    }).el,
  );

  render();

  return simFrame(
    'Quanta memória o modelo precisa?',
    'Escolha o tamanho do modelo, a precisão dos pesos e o tamanho do contexto. Os números são estimativas de ordem de grandeza, não valores exatos de um modelo específico.',
    controls,
    statsBox,
    breakdown,
    h('h4', {}, 'Cabe em qual dispositivo?'),
    devices,
  );
}
