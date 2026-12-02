/**
 * Pequenos utilitários de DOM usados por todo o app.
 *
 * O projeto não usa framework (React, Vue...) de propósito: tudo é
 * TypeScript puro, para que qualquer pessoa consiga ler e manter o código
 * sem conhecer uma biblioteca específica. A função `h` abaixo é o "tijolo"
 * básico para montar elementos de forma declarativa.
 */

/** Atributos aceitos por `h`. Funções em `on*` viram event listeners. */
export type Attrs = Record<string, string | number | boolean | EventListener | undefined | null>;

/** Filhos aceitos por `h`: elementos, textos ou listas (que são achatadas). */
export type Child = Node | string | number | null | undefined | false | Child[];

/**
 * Cria um elemento HTML.
 *
 * @example
 *   h('button', { class: 'btn', onclick: () => alert('oi') }, 'Clique')
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2), value);
    } else if (value === true) {
      el.setAttribute(key, '');
    } else {
      el.setAttribute(key, String(value));
    }
  }
  appendChildren(el, children);
  return el;
}

/** Adiciona filhos (aceita listas aninhadas e ignora valores vazios). */
export function appendChildren(parent: Node, children: Child[]): void {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

/** Remove todos os filhos e coloca os novos no lugar. */
export function replaceChildren(parent: Element, ...children: Child[]): void {
  parent.replaceChildren();
  appendChildren(parent, children);
}

export interface SliderOptions {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Como exibir o valor ao lado do rótulo (padrão: o próprio número). */
  format?: (v: number) => string;
  /** Texto curto de ajuda exibido abaixo do controle. */
  hint?: string;
  onInput: (v: number) => void;
}

/**
 * Cria um controle deslizante (range) com rótulo e valor visível.
 * Retorna o container e uma função para alterar o valor via código.
 */
export function slider(opts: SliderOptions): { el: HTMLElement; set: (v: number) => void } {
  const fmt = opts.format ?? ((v: number) => String(v));
  const output = h('output', {}, fmt(opts.value));
  const input = h('input', {
    type: 'range',
    min: opts.min,
    max: opts.max,
    step: opts.step,
    value: opts.value,
    'aria-label': opts.label,
  });
  input.addEventListener('input', () => {
    const v = Number(input.value);
    output.textContent = fmt(v);
    opts.onInput(v);
  });
  const el = h(
    'label',
    { class: 'control' },
    h('span', { class: 'control-label' }, opts.label, ' ', output),
    input,
    opts.hint ? h('small', { class: 'hint' }, opts.hint) : null,
  );
  return {
    el,
    set(v: number) {
      input.value = String(v);
      output.textContent = fmt(v);
      opts.onInput(v);
    },
  };
}

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

/** Cria um <select> com rótulo. */
export function select<T extends string>(
  label: string,
  options: SelectOption<T>[],
  value: T,
  onChange: (v: T) => void,
): HTMLElement {
  const sel = h(
    'select',
    { 'aria-label': label },
    options.map((o) => h('option', { value: o.value, selected: o.value === value }, o.label)),
  );
  sel.addEventListener('change', () => onChange(sel.value as T));
  return h('label', { class: 'control' }, h('span', { class: 'control-label' }, label), sel);
}

/** Moldura padrão de um simulador: título, descrição e área de conteúdo. */
export function simFrame(title: string, description: string, ...body: Child[]): HTMLElement {
  return h(
    'section',
    { class: 'sim', 'aria-label': title },
    h('header', { class: 'sim-header' }, h('span', { class: 'sim-badge' }, 'Simulador'), h('h3', {}, title)),
    h('p', { class: 'sim-desc' }, description),
    ...body,
  );
}

/** Um "cartão" de estatística: valor grande + rótulo pequeno. */
export function stat(label: string, value: string, extraClass = ''): HTMLElement {
  return h(
    'div',
    { class: `stat ${extraClass}`.trim() },
    h('span', { class: 'stat-value' }, value),
    h('span', { class: 'stat-label' }, label),
  );
}
