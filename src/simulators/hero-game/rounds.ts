/**
 * Rodadas do jogo "Pense como um LLM" (página inicial).
 *
 * As probabilidades são ILUSTRATIVAS: imitam o que um modelo de linguagem
 * real costuma prever, mas não vêm de um modelo específico. O que sobra
 * até 100% fica para "outros tokens" (milhares de opções improváveis).
 */
export interface Round {
  /** Início da frase; o espaço em branco é a próxima palavra. */
  prompt: string;
  /** Opções mostradas ao jogador, com a probabilidade "do modelo". */
  options: { word: string; prob: number }[];
  /** Curiosidade exibida depois da resposta. */
  insight: string;
}

export const ROUNDS: Round[] = [
  {
    prompt: 'Bom dia! Tudo',
    options: [
      { word: 'bem', prob: 0.82 },
      { word: 'certo', prob: 0.07 },
      { word: 'tranquilo', prob: 0.05 },
      { word: 'azul', prob: 0.0004 },
    ],
    insight: 'Frases muito comuns deixam o modelo quase certo da resposta. Ele viu "Tudo bem?" milhões de vezes no treino.',
  },
  {
    prompt: 'Para fazer um bolo você precisa de farinha, ovos e',
    options: [
      { word: 'açúcar', prob: 0.61 },
      { word: 'leite', prob: 0.19 },
      { word: 'manteiga', prob: 0.12 },
      { word: 'gasolina', prob: 0.0002 },
    ],
    insight: 'O modelo nunca comeu um bolo, mas "sabe" receitas porque leu muitas delas. Conhecimento vem de padrões no texto.',
  },
  {
    prompt: 'Era uma vez uma princesa que morava em um',
    options: [
      { word: 'castelo', prob: 0.68 },
      { word: 'reino', prob: 0.14 },
      { word: 'palácio', prob: 0.09 },
      { word: 'foguete', prob: 0.002 },
    ],
    insight: 'Escolher sempre a palavra mais provável deixa o texto previsível. Por isso existe a temperatura: ela dá chance ao "foguete".',
  },
  {
    prompt: 'O Brasil é o país do',
    options: [
      { word: 'futebol', prob: 0.55 },
      { word: 'carnaval', prob: 0.22 },
      { word: 'samba', prob: 0.08 },
      { word: 'inverno', prob: 0.001 },
    ],
    insight: 'Aqui há várias respostas boas. Quando a probabilidade se divide, a mesma pergunta pode gerar respostas diferentes a cada vez.',
  },
  {
    prompt: '2 + 2 =',
    options: [
      { word: '4', prob: 0.93 },
      { word: 'quatro', prob: 0.04 },
      { word: '5', prob: 0.01 },
      { word: '22', prob: 0.004 },
    ],
    insight: 'O modelo não tem uma calculadora dentro: ele aprendeu que "4" costuma vir depois de "2 + 2 =". Em contas grandes, isso pode falhar.',
  },
];

/** Probabilidade que sobra para "outros tokens". */
export function othersProb(round: Round): number {
  return Math.max(0, 1 - round.options.reduce((s, o) => s + o.prob, 0));
}

/** Nota final: média da probabilidade das palavras escolhidas, de 0 a 100. */
export function finalScore(chosenProbs: readonly number[]): number {
  if (chosenProbs.length === 0) return 0;
  return Math.round((chosenProbs.reduce((a, b) => a + b, 0) / chosenProbs.length) * 100);
}
