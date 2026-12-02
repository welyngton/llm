/**
 * Catálogo de simuladores.
 *
 * Cada simulador é uma função que devolve um elemento HTML pronto. Para usar
 * um simulador dentro de uma lição (arquivo Markdown), escreva:
 *
 *   <div data-sim="tokenizador"></div>
 *
 * Para criar um simulador novo:
 *   1. Crie a pasta `src/simulators/<nome>/` com a lógica (sem DOM, testável)
 *      e a interface (`view.ts`).
 *   2. Registre-o abaixo com um id curto.
 *   3. Use o id em alguma lição.
 */
import { createContextSimulator } from './context/view';
import { createHeroGame } from './hero-game/view';
import { createFineTuningSimulator } from './finetuning/view';
import { createMemorySimulator } from './memory/view';
import { createModelChoiceSimulator } from './model-choice/view';
import { createNextWordSimulator } from './next-word/view';
import { createQuantizationSimulator } from './quantization/view';
import { createQuizSimulator } from './quiz/view';
import { createRagSimulator } from './rag/view';
import { createSamplingSimulator } from './sampling/view';
import { createSpeedSimulator } from './speed/view';
import { createTokenizerSimulator } from './tokenizer/view';
import { createVectorDbSimulator } from './vector-db/view';

export interface SimulatorInfo {
  title: string;
  /** Lição onde o simulador é explicado. */
  lesson: string;
  create: () => HTMLElement;
}

export const SIMULATORS: Record<string, SimulatorInfo> = {
  'jogo-llm': { title: 'Pense como um LLM', lesson: 'inicio', create: createHeroGame },
  'proxima-palavra': { title: 'Prever a próxima palavra', lesson: 'o-que-e-llm', create: createNextWordSimulator },
  'escolha-modelo': { title: 'LLM ou SLM?', lesson: 'llm-vs-slm', create: createModelChoiceSimulator },
  tokenizador: { title: 'Tokenizador BPE', lesson: 'tokens', create: createTokenizerSimulator },
  memoria: { title: 'Memória do modelo', lesson: 'parametros', create: createMemorySimulator },
  'janela-contexto': { title: 'Janela de contexto', lesson: 'janela-de-contexto', create: createContextSimulator },
  amostragem: { title: 'Temperatura, top-k e top-p', lesson: 'temperatura-e-amostragem', create: createSamplingSimulator },
  velocidade: { title: 'Tokens por segundo', lesson: 'tokens-por-segundo', create: createSpeedSimulator },
  quantizacao: { title: 'Quantização', lesson: 'quantizacao', create: createQuantizationSimulator },
  'fine-tuning': { title: 'Ajuste fino e LoRA', lesson: 'fine-tuning', create: createFineTuningSimulator },
  'banco-vetorial': { title: 'Embeddings e bancos vetoriais', lesson: 'bancos-vetoriais', create: createVectorDbSimulator },
  rag: { title: 'RAG', lesson: 'rag', create: createRagSimulator },
  quiz: { title: 'Quiz de revisão', lesson: 'quiz', create: createQuizSimulator },
};

/**
 * Procura marcadores `data-sim` dentro de `root` e monta os simuladores.
 * Um id desconhecido vira uma mensagem de erro visível (ajuda quem edita
 * o conteúdo a perceber um erro de digitação).
 */
export function mountSimulators(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-sim]').forEach((slot) => {
    const id = slot.dataset.sim ?? '';
    const sim = SIMULATORS[id];
    if (!sim) {
      slot.textContent = `Simulador desconhecido: "${id}". Veja src/simulators/index.ts.`;
      slot.className = 'callout warn';
      return;
    }
    slot.replaceWith(sim.create());
  });
}
