/**
 * Montagem das páginas: lição, página inicial e laboratório.
 */
import { marked } from 'marked';
import { LESSONS, type Lesson } from '../content/lessons';
import { h } from '../lib/dom';
import { mountSimulators, SIMULATORS } from '../simulators';
import { getVisited } from './progress';

/**
 * Converte Markdown em HTML. O conteúdo vem dos nossos próprios arquivos
 * (não do usuário), então é seguro inseri-lo como HTML.
 */
function renderMarkdown(md: string): HTMLElement {
  const article = h('article', { class: 'lesson' });
  article.innerHTML = marked.parse(md, { async: false });
  // Links externos abrem em nova aba.
  article.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
  mountSimulators(article);
  return article;
}

/** Página de uma lição, com navegação anterior/próxima. */
export function lessonPage(lesson: Lesson): HTMLElement {
  const i = LESSONS.indexOf(lesson);
  const prev = LESSONS[i - 1];
  const next = LESSONS[i + 1];
  const article = renderMarkdown(lesson.markdown);
  if (lesson.slug === 'inicio') article.appendChild(trailCards());
  return h(
    'div',
    {},
    // A página inicial abre direto no jogo, sem "migalhas" acima dele.
    lesson.slug === 'inicio' ? null : h('p', { class: 'breadcrumb' }, lesson.section, ` · lição ${i + 1} de ${LESSONS.length}`),
    article,
    h(
      'nav',
      { class: 'pager', 'aria-label': 'Navegação entre lições' },
      prev ? h('a', { class: 'pager-link prev', href: `#/${prev.slug}` }, h('small', {}, '← Anterior'), prev.title) : h('span'),
      next ? h('a', { class: 'pager-link next', href: `#/${next.slug}` }, h('small', {}, 'Próxima →'), next.title) : h('span'),
    ),
  );
}

/** Cartões com todas as lições (usados na página inicial). */
function trailCards(): HTMLElement {
  const visited = getVisited();
  return h(
    'div',
    { class: 'cards' },
    LESSONS.filter((l) => l.slug !== 'inicio').map((l, i) =>
      h(
        'a',
        { class: `card ${visited.has(l.slug) ? 'visited' : ''}`, href: `#/${l.slug}` },
        h('span', { class: 'card-num' }, String(i + 1).padStart(2, '0')),
        h('strong', {}, l.title),
        h('span', {}, l.summary),
      ),
    ),
  );
}

/** Laboratório: todos os simuladores numa só página. */
export function labPage(): HTMLElement {
  return h(
    'div',
    {},
    h('article', { class: 'lesson' },
      h('h1', {}, 'Laboratório'),
      h('p', {}, 'Todos os simuladores em um só lugar. Cada um tem a lição correspondente com a explicação completa.')),
    Object.entries(SIMULATORS)
      .filter(([id]) => id !== 'quiz')
      .map(([, sim]) =>
        h('div', { class: 'lab-item' },
          sim.create(),
          h('a', { class: 'lab-link', href: `#/${sim.lesson}` }, `Ler a lição sobre ${sim.title} →`)),
      ),
  );
}

export function notFoundPage(route: string): HTMLElement {
  return h('article', { class: 'lesson' }, h('h1', {}, 'Página não encontrada'), h('p', {}, `Não existe a página "${route}". `, h('a', { href: '#/' }, 'Voltar ao início')));
}
