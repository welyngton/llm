/**
 * Catálogo de lições.
 *
 * O texto de cada lição fica em um arquivo Markdown em `./lessons/`.
 * A ordem desta lista é a ordem da trilha de aprendizado (menu lateral e
 * botões "anterior/próxima").
 *
 * Para adicionar uma lição:
 *   1. Crie `src/content/lessons/NN-nome.md`.
 *   2. Importe-o abaixo com o sufixo `?raw` (o Vite entrega o texto puro).
 *   3. Adicione um objeto em LESSONS.
 */
import inicio from './lessons/00-inicio.md?raw';
import oQueELlm from './lessons/01-o-que-e-llm.md?raw';
import llmVsSlm from './lessons/02-llm-vs-slm.md?raw';
import tokens from './lessons/03-tokens.md?raw';
import parametros from './lessons/04-parametros.md?raw';
import janela from './lessons/05-janela-de-contexto.md?raw';
import amostragem from './lessons/06-temperatura-e-amostragem.md?raw';
import velocidade from './lessons/07-tokens-por-segundo.md?raw';
import quantizacao from './lessons/08-quantizacao.md?raw';
import fineTuning from './lessons/09-fine-tuning.md?raw';
import bancosVetoriais from './lessons/10-bancos-vetoriais.md?raw';
import rag from './lessons/11-rag.md?raw';
import quandoUsar from './lessons/12-quando-usar-cada-tecnica.md?raw';
import glossario from './lessons/13-glossario.md?raw';
import quiz from './lessons/14-quiz.md?raw';

export interface Lesson {
  /** Identificador usado na URL: #/slug */
  slug: string;
  title: string;
  /** Frase curta exibida nos cartões da página inicial. */
  summary: string;
  /** Grupo no menu lateral. */
  section: string;
  markdown: string;
}

export const LESSONS: Lesson[] = [
  { slug: 'inicio', title: 'Boas-vindas', section: 'Comece aqui', summary: 'Jogo: pense como um LLM.', markdown: inicio },
  { slug: 'o-que-e-llm', title: 'O que é um LLM?', section: 'Fundamentos', summary: 'Um previsor de próximo token treinado com muito texto.', markdown: oQueELlm },
  { slug: 'llm-vs-slm', title: 'LLM vs SLM', section: 'Fundamentos', summary: 'Modelos grandes e pequenos: quando usar cada um.', markdown: llmVsSlm },
  { slug: 'tokens', title: 'Tokens e tokenização', section: 'Fundamentos', summary: 'A unidade que o modelo lê, escreve e cobra.', markdown: tokens },
  { slug: 'parametros', title: 'Parâmetros e memória', section: 'Fundamentos', summary: 'O que são os "bilhões" e quanta RAM eles exigem.', markdown: parametros },
  { slug: 'janela-de-contexto', title: 'Janela de contexto', section: 'Usando modelos', summary: 'A memória de curto prazo do modelo.', markdown: janela },
  { slug: 'temperatura-e-amostragem', title: 'Temperatura, top-k e top-p', section: 'Usando modelos', summary: 'Como o modelo escolhe cada palavra.', markdown: amostragem },
  { slug: 'tokens-por-segundo', title: 'Tokens por segundo', section: 'Usando modelos', summary: 'Velocidade de geração e o que a limita.', markdown: velocidade },
  { slug: 'quantizacao', title: 'Quantização', section: 'Adaptando modelos', summary: 'Encolher o modelo usando menos bits por peso.', markdown: quantizacao },
  { slug: 'fine-tuning', title: 'Fine-tuning (ajuste fino)', section: 'Adaptando modelos', summary: 'Ensinar um comportamento novo a um modelo pronto.', markdown: fineTuning },
  { slug: 'bancos-vetoriais', title: 'Embeddings e bancos vetoriais', section: 'Adaptando modelos', summary: 'Busca por significado, a base do RAG.', markdown: bancosVetoriais },
  { slug: 'rag', title: 'RAG', section: 'Adaptando modelos', summary: 'Dar ao modelo documentos na hora da pergunta.', markdown: rag },
  { slug: 'quando-usar', title: 'Prompt, RAG ou fine-tuning?', section: 'Adaptando modelos', summary: 'Um guia de decisão.', markdown: quandoUsar },
  { slug: 'glossario', title: 'Glossário', section: 'Revisão', summary: 'Todos os termos em um só lugar.', markdown: glossario },
  { slug: 'quiz', title: 'Quiz', section: 'Revisão', summary: 'Teste o que você aprendeu.', markdown: quiz },
];

export function findLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
