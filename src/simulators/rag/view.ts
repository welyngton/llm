/**
 * Simulador "RAG": busca documentos relevantes para uma pergunta e mostra o
 * prompt aumentado que seria enviado ao LLM.
 */
import { h, replaceChildren, simFrame, slider } from '../../lib/dom';
import { num } from '../../lib/format';
import { buildIndex, buildPrompt, search, SAMPLE_DOCS, SAMPLE_QUESTIONS, type Doc } from './rag';

export function createRagSimulator(): HTMLElement {
  const docs: Doc[] = SAMPLE_DOCS.map((d) => ({ ...d }));
  let index = buildIndex(docs);
  let k = 2;
  let minScore = 0.1;
  let useRag = true;

  const question = h('input', { type: 'text', value: SAMPLE_QUESTIONS[0]!, 'aria-label': 'Pergunta' });
  const results = h('div', { class: 'rag-results' });
  const prompt = h('pre', { class: 'prompt' });
  const note = h('p', { class: 'callout' });

  function render() {
    const hits = search(index, question.value);
    const selected = useRag ? hits.filter((x) => x.score >= minScore).slice(0, k) : [];

    replaceChildren(
      results,
      hits.map((hit) => {
        const chosen = selected.includes(hit);
        return h(
          'div',
          { class: `rag-doc ${chosen ? 'chosen' : ''}` },
          h('div', { class: 'rag-doc-head' },
            h('strong', {}, hit.doc.title),
            h('span', { class: 'score' }, `similaridade ${num(hit.score, 2)}`)),
          h('div', { class: 'bar-track thin' }, h('div', { class: 'bar final', style: `width:${hit.score * 100}%` })),
          h('p', {}, hit.doc.text),
          hit.matched.length ? h('small', { class: 'muted' }, 'termos em comum: ', hit.matched.join(', ')) : null,
        );
      }),
    );

    prompt.textContent = buildPrompt(question.value, selected.map((s) => s.doc));

    if (!useRag) {
      note.className = 'callout warn';
      note.textContent = 'Sem RAG o modelo só tem a pergunta. Ele não conhece o Café Aurora e pode inventar uma resposta convincente, mas errada (alucinação).';
    } else if (selected.length === 0) {
      note.className = 'callout warn';
      note.textContent = 'Nenhum documento passou do limite de similaridade. O prompt instrui o modelo a dizer que não sabe. Repare: a busca por palavras não entende sinônimos ("cachorro" ≠ "animais de estimação"); embeddings de verdade resolveriam isso.';
    } else {
      note.className = 'callout ok';
      note.textContent = `${selected.length} documento(s) relevante(s) foram colados no prompt. Agora o modelo pode responder com base em fatos, citando a fonte.`;
    }
  }

  question.addEventListener('input', render);

  const examples = h(
    'div',
    { class: 'chips' },
    SAMPLE_QUESTIONS.map((q) =>
      h('button', { class: 'chip', onclick: () => { question.value = q; render(); } }, q),
    ),
  );

  const ragToggle = h('input', { type: 'checkbox', checked: true });
  ragToggle.addEventListener('change', () => { useRag = ragToggle.checked; render(); });

  // Permite ao aprendiz adicionar um documento à base.
  const newTitle = h('input', { type: 'text', placeholder: 'Título do documento', 'aria-label': 'Título do novo documento' });
  const newText = h('textarea', { rows: 2, placeholder: 'Conteúdo (ex.: "Vendemos pizza às sextas a partir das 18h.")', 'aria-label': 'Conteúdo do novo documento' });
  const addDoc = h('button', {
    class: 'btn secondary',
    onclick: () => {
      if (!newText.value.trim()) return;
      docs.push({ id: `user-${docs.length}`, title: newTitle.value.trim() || 'Documento novo', text: newText.value.trim() });
      index = buildIndex(docs); // reindexa a base
      newTitle.value = '';
      newText.value = '';
      render();
    },
  }, 'Adicionar à base');

  render();

  return simFrame(
    'RAG: busca + geração',
    'A base de conhecimento é de uma cafeteria fictícia, o Café Aurora. Faça uma pergunta: o buscador encontra os trechos mais parecidos e monta o prompt que seria enviado ao LLM.',
    h('div', { class: 'controls single' }, h('label', { class: 'control' }, h('span', { class: 'control-label' }, 'Pergunta do usuário'), question)),
    examples,
    h(
      'div',
      { class: 'controls' },
      h('label', { class: 'check' }, ragToggle, ' Usar RAG'),
      slider({ label: 'Quantos trechos (k):', min: 1, max: 5, step: 1, value: k, onInput: (v) => { k = v; render(); } }).el,
      slider({
        label: 'Similaridade mínima:', min: 0, max: 0.5, step: 0.05, value: minScore,
        format: (v) => num(v, 2),
        onInput: (v) => { minScore = v; render(); },
      }).el,
    ),
    note,
    h('div', { class: 'two-cols wide-right' },
      h('div', {}, h('h4', {}, '1. Busca na base (ranking)'), results),
      h('div', {}, h('h4', {}, '2. Prompt enviado ao LLM'), prompt)),
    h('details', {},
      h('summary', {}, 'Adicionar um documento à base de conhecimento'),
      h('div', { class: 'controls single' }, newTitle, newText, addDoc)),
  );
}
