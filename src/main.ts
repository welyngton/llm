/**
 * Ponto de entrada do app.
 *
 * Monta o layout (menu lateral + área de conteúdo) e troca o conteúdo
 * sempre que a rota (#/...) muda.
 */
import './styles/main.css';
import { LESSONS, findLesson } from './content/lessons';
import { h, replaceChildren } from './lib/dom';
import { labPage, lessonPage, notFoundPage } from './app/pages';
import { getVisited, markVisited } from './app/progress';
import { startRouter } from './app/router';

const APP_TITLE = 'LLM na Prática';

const content = h('main', { id: 'conteudo', class: 'content', tabindex: '-1' });
const nav = h('nav', { class: 'sidebar', 'aria-label': 'Lições' });
const menuButton = h('button', { class: 'menu-button', 'aria-expanded': 'false', 'aria-controls': 'menu' }, '☰ Lições');

/** Desenha o menu lateral, agrupado por seção, destacando a rota atual. */
function renderNav(active: string) {
  const visited = getVisited();
  const sections = [...new Set(LESSONS.map((l) => l.section))];
  replaceChildren(
    nav,
    h('a', { class: 'brand', href: '#/' }, h('span', { class: 'brand-mark', 'aria-hidden': 'true' }, '◆'), APP_TITLE),
    sections.map((section) =>
      h('div', { class: 'nav-section' },
        h('p', { class: 'nav-title' }, section),
        LESSONS.filter((l) => l.section === section).map((l) =>
          h('a', {
            href: `#/${l.slug}`,
            class: `nav-link ${l.slug === active ? 'active' : ''} ${visited.has(l.slug) ? 'visited' : ''}`,
            'aria-current': l.slug === active ? 'page' : undefined,
          }, l.title),
        )),
    ),
    h('div', { class: 'nav-section' },
      h('p', { class: 'nav-title' }, 'Prática'),
      h('a', { href: '#/laboratorio', class: `nav-link ${active === 'laboratorio' ? 'active' : ''}` }, 'Laboratório (todos os simuladores)')),
  );
  nav.id = 'menu';
}

function onRoute(route: string) {
  const slug = route || 'inicio';
  let page: HTMLElement;
  let title: string;

  if (slug === 'laboratorio') {
    page = labPage();
    title = 'Laboratório';
  } else {
    const lesson = findLesson(slug);
    if (lesson) {
      markVisited(lesson.slug);
      page = lessonPage(lesson);
      title = lesson.title;
    } else {
      page = notFoundPage(slug);
      title = 'Não encontrado';
    }
  }

  renderNav(slug);
  replaceChildren(content, page);
  document.title = `${title} · ${APP_TITLE}`;
  document.body.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}

menuButton.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuButton.setAttribute('aria-expanded', String(open));
});

const app = document.getElementById('app')!;
app.append(
  h('a', { class: 'skip-link', href: '#conteudo', onclick: (e: Event) => { e.preventDefault(); content.focus(); } }, 'Pular para o conteúdo'),
  h('header', { class: 'topbar' }, menuButton, h('a', { class: 'brand small', href: '#/' }, APP_TITLE)),
  nav,
  content,
);

startRouter(onRoute);
