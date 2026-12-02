/**
 * Simulador "Quantização": 64 pesos de mentira são quantizados ao vivo.
 * O gráfico mostra o valor original, o valor reconstruído e o erro.
 */
import { h, replaceChildren, select, simFrame, slider, stat } from '../../lib/dom';
import { num, pct } from '../../lib/format';
import { createRng, normal } from '../../lib/random';
import { quantize, snrDb } from './quantization';

const N = 64;
const SVG_NS = 'http://www.w3.org/2000/svg';

/** Gera pesos com distribuição normal (como em redes neurais reais). */
function makeWeights(withOutlier: boolean): number[] {
  const rng = createRng(7);
  const w = Array.from({ length: N }, () => normal(rng) * 0.05);
  if (withOutlier) w[20] = 0.6; // um "outlier": peso muito maior que os outros
  return w;
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

export function createQuantizationSimulator(): HTMLElement {
  let bits = 4;
  let blockSize = N;
  let outlier = false;

  const chartBox = h('div', { class: 'chart' });
  const statsBox = h('div', { class: 'stats' });

  function render() {
    const weights = makeWeights(outlier);
    const res = quantize(weights, bits, blockSize);

    // --- Gráfico ---
    const W = 640;
    const H = 260;
    const pad = 24;
    const maxAbs = Math.max(...weights.map(Math.abs)) * 1.1;
    const x = (i: number) => pad + (i * (W - 2 * pad)) / (N - 1);
    const y = (v: number) => H / 2 - (v / maxAbs) * (H / 2 - pad);

    const chart = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Pesos originais e quantizados' });
    chart.appendChild(svg('line', { x1: pad, x2: W - pad, y1: y(0), y2: y(0), class: 'axis' }));

    // Níveis de quantização do primeiro bloco (linhas tracejadas), se forem poucos.
    const qmax = 2 ** (bits - 1) - 1;
    if (qmax <= 15) {
      for (let k = -qmax; k <= qmax; k++) {
        const v = k * res.scales[0]!;
        if (Math.abs(v) <= maxAbs) chart.appendChild(svg('line', { x1: pad, x2: W - pad, y1: y(v), y2: y(v), class: 'level' }));
      }
    }
    weights.forEach((w, i) => {
      const d = res.dequantized[i]!;
      chart.appendChild(svg('line', { x1: x(i), x2: x(i), y1: y(w), y2: y(d), class: 'err' }));
      chart.appendChild(svg('circle', { cx: x(i), cy: y(w), r: 3.5, class: 'orig' }));
      chart.appendChild(svg('rect', { x: x(i) - 2.5, y: y(d) - 2.5, width: 5, height: 5, class: 'deq' }));
    });
    replaceChildren(
      chartBox,
      h('div', { class: 'bar-legend' },
        h('span', { class: 'swatch orig' }), ' original ',
        h('span', { class: 'swatch deq' }), ' quantizado ',
        h('span', { class: 'swatch err' }), ' erro',
        qmax <= 15 ? [h('span', { class: 'swatch level' }), ' níveis possíveis (1º bloco)'] : null),
      chart as unknown as Node,
    );

    // --- Números ---
    const zeroed = res.q.filter((v, i) => v === 0 && weights[i] !== 0).length;
    replaceChildren(
      statsBox,
      stat('Níveis possíveis', num(2 * qmax + 1, 0)),
      stat('Bits por peso (com escalas)', num(res.effectiveBits, 2)),
      stat('Economia vs FP16', pct(1 - res.effectiveBits / 16, 0)),
      stat('Fidelidade (SNR)', `${num(snrDb(weights, res.mse), 1)} dB`, 'highlight'),
      stat('Pesos que viraram zero', `${zeroed} de ${N}`, zeroed > N / 3 ? 'warn' : ''),
    );
  }

  const outlierToggle = h('input', { type: 'checkbox' });
  outlierToggle.addEventListener('change', () => {
    outlier = outlierToggle.checked;
    render();
  });

  const controls = h(
    'div',
    { class: 'controls' },
    slider({
      label: 'Bits por peso:', min: 2, max: 8, step: 1, value: bits,
      format: (v) => `${v} bits`,
      onInput: (v) => { bits = v; render(); },
    }).el,
    select(
      'Tamanho do bloco (cada bloco tem sua escala)',
      [
        { value: String(N), label: `${N} (uma escala para tudo)` },
        { value: '32', label: '32' },
        { value: '16', label: '16' },
        { value: '8', label: '8' },
      ],
      String(blockSize),
      (v) => { blockSize = Number(v); render(); },
    ),
    h('label', { class: 'check' }, outlierToggle, ' Incluir um peso "outlier" (muito grande)'),
  );

  render();

  return simFrame(
    'Quantização na prática',
    'Cada bolinha é um peso do modelo. Cada quadradinho é o mesmo peso depois de quantizado e reconstruído. Menos bits = menos níveis = mais erro. Ative o outlier e veja como um único peso grande estraga a escala de todo o bloco — e como blocos menores resolvem isso.',
    controls,
    chartBox,
    statsBox,
  );
}
