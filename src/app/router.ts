/**
 * Roteador baseado em hash (#/rota).
 *
 * Por que hash? O GitHub Pages só serve arquivos estáticos: uma URL como
 * /llm/tokens daria 404. Com /llm/#/tokens, o servidor sempre entrega o
 * index.html e o próprio app decide o que mostrar.
 */

/** Rota atual, sem o "#/" (ex.: "tokens"). Vazio = página inicial. */
export function currentRoute(): string {
  return decodeURIComponent(location.hash.replace(/^#\/?/, '').split('?')[0] ?? '');
}

/** Chama `onChange` agora e a cada mudança de rota. */
export function startRouter(onChange: (route: string) => void): void {
  window.addEventListener('hashchange', () => onChange(currentRoute()));
  onChange(currentRoute());
}
