/**
 * Funções de formatação de números no padrão brasileiro (vírgula decimal).
 */

const nf = (digits: number) =>
  new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: 0 });

/** Formata um número com até `digits` casas decimais. */
export function num(value: number, digits = 2): string {
  return nf(digits).format(value);
}

/** Formata uma fração (0–1) como porcentagem. */
export function pct(fraction: number, digits = 1): string {
  return `${nf(digits).format(fraction * 100)}%`;
}

/**
 * Formata uma quantidade de bytes em unidades binárias legíveis
 * (KB, MB, GB...). Usamos base 1024, como os gerenciadores de memória.
 */
export function bytes(value: number, digits = 1): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = value;
  let i = 0;
  while (Math.abs(v) >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${nf(digits).format(v)} ${units[i]}`;
}

/** Formata grandes quantidades: 1,2 mil, 3,4 mi, 7 bi... */
export function compact(value: number, digits = 1): string {
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${nf(digits).format(value / 1e12)} tri`;
  if (abs >= 1e9) return `${nf(digits).format(value / 1e9)} bi`;
  if (abs >= 1e6) return `${nf(digits).format(value / 1e6)} mi`;
  if (abs >= 1e3) return `${nf(digits).format(value / 1e3)} mil`;
  return nf(digits).format(value);
}
