/**
 * Ajudante "LLM ou SLM?": cada critério puxa a recomendação para um lado.
 * Pontuação positiva favorece SLM; negativa favorece LLM.
 */

export interface Criterion {
  id: string;
  label: string;
  /** Peso: > 0 favorece SLM, < 0 favorece LLM. */
  weight: number;
  /** Por que esse critério pesa para esse lado. */
  why: string;
}

export const CRITERIA: Criterion[] = [
  { id: 'offline', label: 'Precisa funcionar sem internet', weight: 3, why: 'SLMs rodam no próprio aparelho.' },
  { id: 'privacy', label: 'Os dados não podem sair do dispositivo/empresa', weight: 2, why: 'Rodar localmente evita enviar dados a terceiros.' },
  { id: 'device', label: 'Vai rodar em celular, notebook ou hardware modesto', weight: 3, why: 'Modelos grandes não cabem na memória desses aparelhos.' },
  { id: 'latency', label: 'Precisa de respostas instantâneas', weight: 2, why: 'Menos parâmetros = mais tokens por segundo.' },
  { id: 'cost', label: 'Milhões de requisições com orçamento apertado', weight: 2, why: 'Cada token de um modelo pequeno custa uma fração.' },
  { id: 'narrow', label: 'Tarefa específica e bem definida (classificar, extrair, resumir)', weight: 2, why: 'Um SLM ajustado para uma tarefa pode igualar um LLM nela.' },
  { id: 'reasoning', label: 'Exige raciocínio complexo em várias etapas', weight: -3, why: 'Capacidade de raciocínio cresce com a escala.' },
  { id: 'broad', label: 'Precisa de conhecimento amplo sobre qualquer assunto', weight: -3, why: 'Mais parâmetros guardam mais conhecimento do mundo.' },
  { id: 'code', label: 'Gerar código ou textos longos de alta qualidade', weight: -2, why: 'Modelos grandes erram menos em tarefas abertas e longas.' },
  { id: 'multilang', label: 'Muitos idiomas, inclusive os menos comuns', weight: -1, why: 'Modelos pequenos costumam priorizar poucos idiomas.' },
];

export interface Recommendation {
  score: number;
  verdict: 'SLM' | 'LLM' | 'Depende';
  text: string;
}

export function recommend(selected: ReadonlySet<string>): Recommendation {
  const score = CRITERIA.filter((c) => selected.has(c.id)).reduce((s, c) => s + c.weight, 0);
  if (selected.size === 0) return { score, verdict: 'Depende', text: 'Marque as necessidades do seu projeto.' };
  if (score >= 2) return { score, verdict: 'SLM', text: 'Um modelo pequeno (SLM), talvez ajustado para a sua tarefa, deve atender bem — e sai mais barato e rápido.' };
  if (score <= -2) return { score, verdict: 'LLM', text: 'Um modelo grande (LLM), normalmente acessado por API na nuvem, é a escolha mais segura.' };
  return { score, verdict: 'Depende', text: 'Empate técnico. Uma arquitetura híbrida é comum: um SLM resolve o grosso e encaminha os casos difíceis a um LLM.' };
}
