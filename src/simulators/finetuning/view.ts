/**
 * Simuladores de ajuste fino:
 *  1) "Antes e depois": um modelo de bigramas aprende um domínio novo.
 *  2) Calculadora de LoRA: quantos parâmetros e quanta memória cada método usa.
 */
import { h, replaceChildren, select, simFrame, slider, stat } from '../../lib/dom';
import { bytes, compact, pct } from '../../lib/format';
import { MODEL_PRESETS } from '../memory/memory';
import {
  cloneCounts,
  FINETUNE_BASE_CORPUS,
  FINETUNE_DOMAIN_CORPUS,
  predictNext,
  trainBigrams,
  type Prediction,
} from '../next-word/bigram';
import { loraParams, trainingMemory, type Method } from './lora';

export function createFineTuningSimulator(): HTMLElement {
  return h('div', { class: 'sim-group' }, createBeforeAfter(), createLoraCalculator());
}

function predictionBars(title: string, preds: Prediction[]): HTMLElement {
  return h(
    'div',
    { class: 'bars compact' },
    h('h4', {}, title),
    preds.map((p) =>
      h(
        'div',
        { class: 'bar-row' },
        h('span', { class: 'bar-label' }, p.word),
        h('div', { class: 'bar-track' }, h('div', { class: 'bar final', style: `width:${p.prob * 100}%` })),
        h('span', { class: 'bar-value' }, pct(p.prob, 0)),
      ),
    ),
  );
}

function createBeforeAfter(): HTMLElement {
  const base = trainBigrams(FINETUNE_BASE_CORPUS);
  let epochs = 3;
  let word = 'banco';
  const grid = h('div', { class: 'two-cols' });

  function render() {
    // "Ajustar" = continuar o treino com os dados do domínio, `epochs` vezes.
    const tuned = trainBigrams(FINETUNE_DOMAIN_CORPUS, epochs, cloneCounts(base));
    replaceChildren(
      grid,
      predictionBars('Modelo base', predictNext(base, word)),
      predictionBars(`Depois do ajuste (${epochs} época${epochs === 1 ? '' : 's'})`, predictNext(tuned, word)),
    );
  }

  render();

  return simFrame(
    'Antes e depois do ajuste fino',
    'O modelo base aprendeu "banco" como assento de praça. Depois o ajustamos com frases do mundo financeiro. Aumente as épocas (quantas vezes ele revê os dados novos) e veja as previsões mudarem.',
    h(
      'div',
      { class: 'controls' },
      select('Palavra', [
        { value: 'banco', label: 'banco' },
        { value: 'o', label: 'o' },
        { value: 'do', label: 'do' },
        { value: 'de', label: 'de' },
      ], word, (v) => { word = v; render(); }),
      slider({
        label: 'Épocas de ajuste:', min: 0, max: 10, step: 1, value: epochs,
        hint: 'Épocas demais = o modelo "esquece" o uso antigo (esquecimento catastrófico).',
        onInput: (v) => { epochs = v; render(); },
      }).el,
    ),
    grid,
  );
}

function createLoraCalculator(): HTMLElement {
  let modelId = '8b';
  let rank = 16;
  let matrices = 4;
  const table = h('div', { class: 'table-wrap' });

  function render() {
    const model = MODEL_PRESETS.find((m) => m.id === modelId)!;
    const adapters = loraParams(model.hidden, model.layers, rank, matrices);
    const methods: { id: Method; label: string }[] = [
      { id: 'full', label: 'Ajuste completo' },
      { id: 'lora', label: 'LoRA (base em FP16)' },
      { id: 'qlora', label: 'QLoRA (base em 4 bits)' },
    ];
    replaceChildren(
      table,
      h(
        'table',
        {},
        h('thead', {}, h('tr', {}, h('th', {}, 'Método'), h('th', {}, 'Parâmetros treináveis'), h('th', {}, '% do modelo'), h('th', {}, 'Memória aprox.'))),
        h(
          'tbody',
          {},
          methods.map((m) => {
            const mem = trainingMemory(m.id, model.params, adapters);
            return h(
              'tr',
              {},
              h('td', {}, m.label),
              h('td', {}, compact(mem.trainable)),
              h('td', {}, pct(mem.trainable / model.params, 2)),
              h('td', {}, bytes(mem.total)),
            );
          }),
        ),
      ),
      h('div', { class: 'stats' }, stat('Tamanho do arquivo do adaptador (FP16)', bytes(adapters * 2), 'highlight')),
    );
  }

  render();

  return simFrame(
    'Calculadora de LoRA',
    'Compare o ajuste completo com LoRA e QLoRA. A memória não inclui ativações (que dependem do tamanho do lote), então o valor real é maior.',
    h(
      'div',
      { class: 'controls' },
      select('Modelo', MODEL_PRESETS.map((m) => ({ value: m.id, label: m.label })), modelId, (v) => { modelId = v; render(); }),
      slider({
        label: 'Rank (r):', min: 1, max: 7, step: 1, value: Math.log2(rank),
        format: (v) => String(2 ** v),
        hint: 'Rank maior = adaptador mais expressivo e maior.',
        onInput: (v) => { rank = 2 ** v; render(); },
      }).el,
      slider({
        label: 'Matrizes adaptadas por camada:', min: 1, max: 7, step: 1, value: matrices,
        hint: '4 = só atenção (Q, K, V, O); 7 = atenção + MLP.',
        onInput: (v) => { matrices = v; render(); },
      }).el,
    ),
    table,
  );
}
