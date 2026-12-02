/**
 * Guarda no navegador quais lições o aprendiz já visitou.
 * Usa localStorage; se ele estiver bloqueado (modo anônimo, por exemplo),
 * tudo continua funcionando, só sem lembrar o progresso.
 */
const KEY = 'llm-aprendiz:visitadas';

export function getVisited(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

export function markVisited(slug: string): void {
  try {
    const visited = getVisited();
    visited.add(slug);
    localStorage.setItem(KEY, JSON.stringify([...visited]));
  } catch {
    /* armazenamento indisponível: ignorar */
  }
}
