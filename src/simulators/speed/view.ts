/**
 * Simulador "Tokens por segundo": (1) sinta na pele diferentes velocidades
 * de geração e (2) estime a velocidade a partir do hardware.
 */
import { h, replaceChildren, select, simFrame, slider, stat } from '../../lib/dom';
import { bytes, num } from '../../lib/format';
import { MODEL_PRESETS, PRECISIONS, weightsBytes } from '../memory/memory';
import { encode, trainBPE } from '../tokenizer/bpe';
import { TOKENIZER_CORPUS } from '../tokenizer/corpus';
import { estimateDecodeTps, HARDWARE, HUMAN_READING_TPS, totalResponseSeconds } from './speed';

const STREAM_TEXT =
  'Tokens por segundo medem a velocidade com que o modelo escreve a resposta. ' +
  'Abaixo de cinco tokens por segundo a leitura fica travada, porque o texto aparece mais devagar do que conseguimos ler. ' +
  'Entre dez e trinta tokens por segundo a conversa parece fluida. ' +
  'Acima de cem tokens por segundo o texto surge quase de uma vez, o que é ótimo para gerar código ou documentos longos. ' +
  'Lembre que antes do primeiro token existe uma espera: o modelo precisa ler todo o seu prompt.';

export function createSpeedSimulator(): HTMLElement {
  return h('div', { class: 'sim-group' }, createStreamDemo(), createHardwareCalculator());
}

/** Parte 1: animação de streaming na velocidade escolhida. */
function createStreamDemo(): HTMLElement {
  let tps = 20;
  let ttft = 0.5;
  let timer: number | undefined;

  // Tokeniza com o BPE didático para que os "pedaços" pareçam tokens reais.
  const tokens = encode(STREAM_TEXT, trainBPE(TOKENIZER_CORPUS, 300));
  const screen = h('div', { class: 'stream', 'aria-live': 'off' });
  const statsBox = h('div', { class: 'stats' });

  function renderStats(shown: number, elapsed: number) {
    replaceChildren(
      statsBox,
      stat('Tokens gerados', `${shown} / ${tokens.length}`),
      stat('Tempo decorrido', `${num(elapsed, 1)} s`),
      stat('Tempo total previsto', `${num(totalResponseSeconds(ttft, tokens.length, tps), 1)} s`),
      stat('Comparado à leitura humana', `${num(tps / HUMAN_READING_TPS, 1)}×`),
    );
  }

  function stop() {
    if (timer !== undefined) cancelAnimationFrame(timer);
    timer = undefined;
  }

  function start() {
    stop();
    const t0 = performance.now();
    screen.replaceChildren(h('span', { class: 'cursor thinking' }, 'pensando…'));
    let shown = -1;
    const tick = () => {
      if (!screen.isConnected) return stop(); // usuário saiu da página
      const elapsed = (performance.now() - t0) / 1000;
      const target = elapsed < ttft ? 0 : Math.min(tokens.length, Math.floor((elapsed - ttft) * tps) + 1);
      if (target !== shown) {
        shown = target;
        screen.replaceChildren(
          ...tokens.slice(0, shown).map((t, i) => h('span', { class: `token-plain c${i % 6}` }, t)),
          h('span', { class: shown === 0 ? 'cursor thinking' : 'cursor' }, shown === 0 ? 'pensando…' : '▍'),
        );
      }
      renderStats(Math.max(0, shown), elapsed);
      if (shown < tokens.length) timer = requestAnimationFrame(tick);
      else timer = undefined;
    };
    timer = requestAnimationFrame(tick);
  }

  renderStats(0, 0);

  return simFrame(
    'Sinta a velocidade',
    'Escolha uma velocidade e clique em "Gerar". As cores mostram onde cada token começa e termina.',
    h(
      'div',
      { class: 'controls' },
      slider({
        label: 'Velocidade:', min: 1, max: 200, step: 1, value: tps,
        format: (v) => `${v} tokens/s`,
        hint: `Leitura humana ≈ ${num(HUMAN_READING_TPS, 1)} tokens/s.`,
        onInput: (v) => { tps = v; },
      }).el,
      slider({
        label: 'Tempo até o 1º token (TTFT):', min: 0, max: 5, step: 0.1, value: ttft,
        format: (v) => `${num(v, 1)} s`,
        hint: 'Cresce com o tamanho do prompt e com a fila do servidor.',
        onInput: (v) => { ttft = v; },
      }).el,
    ),
    h('div', { class: 'buttons' }, h('button', { class: 'btn', onclick: start }, 'Gerar'), h('button', { class: 'btn ghost', onclick: stop }, 'Parar')),
    screen,
    statsBox,
  );
}

/** Parte 2: estimativa de tokens/s a partir de modelo + precisão + hardware. */
function createHardwareCalculator(): HTMLElement {
  let modelId = '8b';
  let precisionId = 'int4';
  let hwId = 'unified';
  const out = h('div', { class: 'stats' });
  const note = h('p', { class: 'callout' });

  function render() {
    const model = MODEL_PRESETS.find((m) => m.id === modelId)!;
    const precision = PRECISIONS.find((p) => p.id === precisionId)!;
    const hw = HARDWARE.find((x) => x.id === hwId)!;
    const size = weightsBytes(model.params, precision.bits);
    const tps = estimateDecodeTps(size, hw.bandwidthGBs);
    replaceChildren(
      out,
      stat('Tamanho dos pesos', bytes(size)),
      stat('Banda de memória', `${num(hw.bandwidthGBs, 0)} GB/s`),
      stat('Velocidade estimada', `${num(tps, tps < 10 ? 1 : 0)} tokens/s`, 'highlight'),
    );
    note.className = `callout ${tps >= HUMAN_READING_TPS * 2 ? 'ok' : tps >= HUMAN_READING_TPS ? '' : 'warn'}`;
    note.textContent =
      tps >= HUMAN_READING_TPS * 2
        ? 'Rápido: mais que o dobro da velocidade de leitura.'
        : tps >= HUMAN_READING_TPS
          ? 'Utilizável: mais ou menos na velocidade de leitura.'
          : 'Lento: você vai ler mais rápido do que o modelo escreve. Tente quantizar mais ou usar um modelo menor.';
  }

  const controls = h(
    'div',
    { class: 'controls' },
    select('Modelo', MODEL_PRESETS.map((m) => ({ value: m.id, label: m.label })), modelId, (v) => { modelId = v; render(); }),
    select('Precisão', PRECISIONS.map((p) => ({ value: p.id, label: p.label })), precisionId, (v) => { precisionId = v; render(); }),
    select('Hardware', HARDWARE.map((x) => ({ value: x.id, label: x.label })), hwId, (v) => { hwId = v; render(); }),
  );
  render();

  return simFrame(
    'Calculadora de tokens/s',
    'Na geração, cada novo token exige ler todos os pesos da memória. Por isso: velocidade ≈ banda de memória ÷ tamanho do modelo (com ~70% de eficiência). A estimativa ignora se o modelo cabe ou não na memória — veja isso no simulador de memória.',
    controls,
    out,
    note,
  );
}
