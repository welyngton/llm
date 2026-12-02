/**
 * Simulador "Tokenizador": mostra como um texto vira tokens (e ids) usando
 * um BPE treinado ao vivo, e como o número de merges (tamanho do
 * vocabulário) muda a quantidade de tokens.
 */
import { h, replaceChildren, simFrame, slider, stat } from '../../lib/dom';
import { num } from '../../lib/format';
import { buildVocab, encode, trainBPE, type Merge } from './bpe';
import { TOKENIZER_CORPUS, TOKENIZER_SAMPLE } from './corpus';

/** Mostra espaços e quebras de linha de forma visível dentro do token. */
function visible(token: string): string {
  return token.replace(/ /g, '·').replace(/\n/g, '↵');
}

export function createTokenizerSimulator(): HTMLElement {
  let numMerges = 150;
  let showIds = false;
  let merges: Merge[] = [];
  let vocab = new Map<string, number>();

  const textarea = h('textarea', { rows: 4, 'aria-label': 'Texto para tokenizar' }, TOKENIZER_SAMPLE);
  const tokensBox = h('div', { class: 'tokens', 'aria-live': 'polite' });
  const stats = h('div', { class: 'stats' });
  const mergesBox = h('div', { class: 'merges' });

  // Treinar é o passo "caro"; só refazemos quando o nº de merges muda.
  function retrain() {
    merges = trainBPE(TOKENIZER_CORPUS, numMerges);
    vocab = buildVocab(TOKENIZER_CORPUS, merges);
    replaceChildren(
      mergesBox,
      h('strong', {}, `Primeiros merges aprendidos (de ${merges.length}): `),
      merges.slice(0, 24).map(([a, b]) => h('code', {}, `${visible(a)} + ${visible(b)}`)),
    );
    render();
  }

  function render() {
    const text = textarea.value;
    const tokens = encode(text, merges);
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    replaceChildren(
      tokensBox,
      tokens.map((t, i) => {
        // Caracteres fora do corpus não estão no vocabulário: ganham um id novo.
        if (!vocab.has(t)) vocab.set(t, vocab.size);
        return h(
          'span',
          { class: `token c${i % 6}`, title: `id ${vocab.get(t)}` },
          showIds ? String(vocab.get(t)) : visible(t),
        );
      }),
    );
    replaceChildren(
      stats,
      stat('Caracteres', num(text.length, 0)),
      stat('Palavras', num(words, 0)),
      stat('Tokens', num(tokens.length, 0)),
      stat('Caracteres por token', tokens.length ? num(text.length / tokens.length, 2) : '–'),
      stat('Tamanho do vocabulário', num(vocab.size, 0)),
    );
  }

  textarea.addEventListener('input', render);

  const idsToggle = h('input', { type: 'checkbox' });
  idsToggle.addEventListener('change', () => {
    showIds = idsToggle.checked;
    render();
  });

  const mergeSlider = slider({
    label: 'Número de merges (junções aprendidas):',
    min: 0,
    max: 600,
    step: 10,
    value: numMerges,
    hint: '0 = cada caractere é um token. Mais merges = vocabulário maior = menos tokens por texto.',
    onInput: (v) => {
      numMerges = v;
      retrain();
    },
  });

  retrain();

  return simFrame(
    'Tokenizador BPE',
    'Digite qualquer texto. O tokenizador abaixo foi treinado, aqui no seu navegador, com alguns parágrafos sobre LLMs. Repare como palavras comuns no treino viram um token só, enquanto palavras raras são quebradas em pedaços.',
    textarea,
    h('div', { class: 'controls' }, mergeSlider.el, h('label', { class: 'check' }, idsToggle, ' Mostrar ids (o que o modelo realmente "vê")')),
    tokensBox,
    stats,
    h('details', {}, h('summary', {}, 'Ver os merges aprendidos'), mergesBox),
  );
}
