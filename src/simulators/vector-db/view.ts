/**
 * Simuladores de embeddings e bancos vetoriais:
 *  1) Mapa de significados + busca (exata vs índice IVF aproximado).
 *  2) Calculadora de espaço ocupado pelos vetores.
 */
import { h, replaceChildren, select, simFrame, slider, stat } from '../../lib/dom';
import { bytes, compact, num, pct } from '../../lib/format';
import {
  buildStore,
  CONCEPTS,
  embed,
  exactSearch,
  ivfSearch,
  project2d,
  recall,
  SAMPLE_QUERIES,
  SAMPLE_TEXTS,
  vectorStorageBytes,
  type Vector,
} from './vectors';

const SVG_NS = 'http://www.w3.org/2000/svg';
function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, text?: string): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

export function createVectorDbSimulator(): HTMLElement {
  return h('div', { class: 'sim-group' }, createMapSearch(), createStorageCalculator());
}

/** Barrinhas com as 8 dimensões de um vetor. */
function vectorBars(v: Vector): HTMLElement {
  return h(
    'div',
    { class: 'vec' },
    CONCEPTS.map((c, i) =>
      h('div', { class: 'vec-cell', title: `${c}: ${num(v[i]!, 2)}` },
        h('div', { class: 'vec-track' }, h('div', { class: `vec-fill k${i}`, style: `height:${Math.max(0, v[i]!) * 100}%` })),
        h('span', {}, c.slice(0, 4))),
    ),
  );
}

function createMapSearch(): HTMLElement {
  const store = buildStore(SAMPLE_TEXTS);
  let k = 3;
  let mode: 'exata' | 'ivf' = 'exata';
  let nprobe = 1;

  const query = h('input', { type: 'text', value: SAMPLE_QUERIES[0]!, 'aria-label': 'Consulta' });
  const vecBox = h('div', { class: 'vec-wrap' });
  const mapBox = h('div', { class: 'vmap' });
  const resultBox = h('div', {});
  const statsBox = h('div', { class: 'stats' });
  const nprobeWrap = h('div', {});

  // Coordenadas do mapa: projeção 2D com um pequeno deslocamento por documento
  // (sem isso, documentos do mesmo tema ficariam exatamente sobrepostos).
  const W = 520;
  const R = 200;
  const toXY = (v: Vector, jitterSeed?: number): [number, number] => {
    let [x, y] = project2d(v);
    if (jitterSeed !== undefined) {
      const a = jitterSeed * 2.39996;
      const r = 0.05 + 0.04 * (jitterSeed % 3);
      x += r * Math.cos(a);
      y += r * Math.sin(a);
    }
    return [W / 2 + x * R, W / 2 + y * R];
  };
  const docXY = store.docs.map((d) => toXY(d.vector, d.id));

  function render() {
    const emb = embed(query.value);
    const empty = emb.known.length === 0;
    const exact = exactSearch(store, emb.vector, k);
    const result = mode === 'exata' ? exact : ivfSearch(store, emb.vector, k, nprobe);
    const hitIds = new Set(result.hits.map((x) => x.doc.id));
    nprobeWrap.hidden = mode !== 'ivf';

    replaceChildren(
      vecBox,
      h('p', { class: 'muted small' },
        empty
          ? 'Nenhuma palavra conhecida pelo nosso "modelo" de brinquedo. Tente termos como cão, viagem, dinheiro, música…'
          : `Palavras reconhecidas: ${emb.known.join(', ')}. Este é o embedding da consulta (8 números):`),
      empty ? null : vectorBars(emb.vector),
    );

    // --- Mapa ---
    const map = svg('svg', { viewBox: `-50 -10 ${W + 100} ${W + 20}`, role: 'img', 'aria-label': 'Mapa 2D dos embeddings' });
    CONCEPTS.forEach((c, i) => {
      const angle = (2 * Math.PI * i) / CONCEPTS.length - Math.PI / 2;
      const probed = result.probed.includes(i);
      const cx = W / 2 + Math.cos(angle) * R;
      const cy = W / 2 + Math.sin(angle) * R;
      map.appendChild(svg('circle', { cx, cy, r: 46, class: `zone k${i} ${probed ? '' : 'off'}` }));
      map.appendChild(svg('text', { x: W / 2 + Math.cos(angle) * (R + 38), y: W / 2 + Math.sin(angle) * (R + 38) + 4, class: 'zone-label' }, c));
    });
    const [qx, qy] = toXY(emb.vector);
    if (!empty) {
      for (const hit of result.hits) {
        const [x, y] = docXY[hit.doc.id]!;
        map.appendChild(svg('line', { x1: qx, y1: qy, x2: x, y2: y, class: 'link' }));
      }
    }
    store.docs.forEach((d) => {
      const [x, y] = docXY[d.id]!;
      const searched = result.probed.includes(d.cluster);
      const dot = svg('circle', { cx: x, cy: y, r: hitIds.has(d.id) && !empty ? 8 : 5.5, class: `doc k${d.cluster} ${hitIds.has(d.id) && !empty ? 'hit' : ''} ${searched ? '' : 'skipped'}` });
      dot.appendChild(svg('title', {}, d.text));
      map.appendChild(dot);
    });
    if (!empty) {
      map.appendChild(svg('path', { d: star(qx, qy, 12, 5), class: 'query' }));
    }
    replaceChildren(mapBox, map as unknown as Node);

    // --- Resultados ---
    replaceChildren(
      resultBox,
      h('h4', {}, `Top ${k} mais parecidos`),
      empty
        ? h('p', { class: 'muted' }, '—')
        : h('ol', { class: 'vresults' },
            result.hits.map((x) =>
              h('li', {},
                h('span', { class: `chipdot k${x.doc.cluster}` }),
                h('span', { class: 'vtext' }, x.doc.text),
                h('span', { class: 'score' }, `cos ${num(x.score, 2)}`)))),
    );

    const rec = recall(exact, result);
    replaceChildren(
      statsBox,
      stat('Comparações feitas', `${result.comparisons} (de ${store.docs.length} docs)`),
      stat('Recall vs busca exata', empty ? '–' : pct(rec, 0), !empty && rec < 1 ? 'warn' : 'highlight'),
      stat('Dimensões do vetor', `${CONCEPTS.length} (reais: 384–3.072)`),
    );
  }

  query.addEventListener('input', render);

  render();

  return simFrame(
    'Mapa de significados e busca vetorial',
    'Cada ponto é um documento guardado no banco vetorial, posicionado pelo seu embedding. A estrela é a sua consulta. A busca devolve os pontos mais próximos em significado — mesmo sem nenhuma palavra em comum.',
    h('div', { class: 'controls single' }, h('label', { class: 'control' }, h('span', { class: 'control-label' }, 'Consulta'), query)),
    h('div', { class: 'chips' }, SAMPLE_QUERIES.map((q) => h('button', { class: 'chip', onclick: () => { query.value = q; render(); } }, q))),
    vecBox,
    h(
      'div',
      { class: 'controls' },
      select('Tipo de busca', [
        { value: 'exata', label: 'Exata (força bruta: compara com tudo)' },
        { value: 'ivf', label: 'Aproximada (índice IVF por clusters)' },
      ], mode, (v) => { mode = v; render(); }),
      slider({ label: 'Resultados (k):', min: 1, max: 6, step: 1, value: k, onInput: (v) => { k = v; render(); } }).el,
      appendTo(nprobeWrap, slider({
        label: 'Clusters visitados (nprobe):', min: 1, max: CONCEPTS.length, step: 1, value: nprobe,
        hint: 'Menos clusters = mais rápido, mas pode perder resultados bons.',
        onInput: (v) => { nprobe = v; render(); },
      }).el),
    ),
    h('div', { class: 'two-cols wide-left' }, mapBox, h('div', {}, resultBox, statsBox)),
    h('p', { class: 'hint' }, 'O mapa achata 8 dimensões em 2 só para podermos ver; a similaridade é calculada com o vetor completo. Passe o mouse sobre um ponto para ler o documento.'),
  );
}

function appendTo(parent: HTMLElement, child: HTMLElement): HTMLElement {
  parent.appendChild(child);
  return parent;
}

/** Caminho SVG de uma estrela de 5 pontas. */
function star(cx: number, cy: number, r: number, points: number): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI * i) / points - Math.PI / 2;
    pts.push(`${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`);
  }
  return `M${pts.join('L')}Z`;
}

function createStorageCalculator(): HTMLElement {
  let exp = 6; // 10^6 vetores
  let dims = 1536;
  let bytesPer = 4;
  const out = h('div', { class: 'stats' });

  function render() {
    const count = 10 ** exp;
    const size = vectorStorageBytes(count, dims, bytesPer);
    replaceChildren(
      out,
      stat('Vetores', compact(count)),
      stat('Espaço só dos vetores', bytes(size), 'highlight'),
      stat('Multiplicações numa busca exata', compact(count * dims)),
    );
  }

  render();

  return simFrame(
    'Quanto espaço ocupam os vetores?',
    'Cada documento (ou pedaço de documento) vira um vetor. Com milhões deles, o tamanho e o custo da busca exata crescem rápido — é por isso que existem índices aproximados e vetores comprimidos.',
    h(
      'div',
      { class: 'controls' },
      slider({
        label: 'Quantidade de vetores:', min: 3, max: 9, step: 1, value: exp,
        format: (v) => compact(10 ** v),
        onInput: (v) => { exp = v; render(); },
      }).el,
      select('Dimensões do embedding', [
        { value: '384', label: '384 (modelos pequenos)' },
        { value: '768', label: '768' },
        { value: '1536', label: '1.536' },
        { value: '3072', label: '3.072 (modelos grandes)' },
      ], String(dims), (v) => { dims = Number(v); render(); }),
      select('Precisão de cada número', [
        { value: '4', label: 'float32 (4 bytes)' },
        { value: '2', label: 'float16 (2 bytes)' },
        { value: '1', label: 'int8 (1 byte)' },
        { value: '0.125', label: 'binário (1 bit)' },
      ], String(bytesPer), (v) => { bytesPer = Number(v); render(); }),
    ),
    out,
  );
}
