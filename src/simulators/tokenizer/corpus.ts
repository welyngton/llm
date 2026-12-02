/**
 * Corpus de treino do tokenizador didático.
 * Pode ser trocado por qualquer texto: quanto mais parecido com o texto que
 * será tokenizado, menos tokens serão necessários (o que é um ponto
 * importante da lição!).
 */
export const TOKENIZER_CORPUS = `
Um modelo de linguagem aprende a prever a próxima palavra de um texto.
Os modelos de linguagem grandes são treinados com muitos textos da internet, livros e códigos.
O modelo não lê palavras: ele lê tokens. Um token pode ser uma palavra inteira, um pedaço de palavra ou um sinal.
Quando o modelo recebe uma pergunta, ele transforma o texto em tokens, calcula as probabilidades do próximo token e escolhe um.
Depois ele junta o token escolhido ao texto e repete o processo, token por token, até terminar a resposta.
A janela de contexto é a quantidade máxima de tokens que o modelo consegue considerar de uma vez.
A temperatura controla a criatividade: temperatura baixa deixa a resposta mais previsível, temperatura alta deixa a resposta mais variada.
A quantização reduz a memória do modelo guardando os parâmetros com menos bits.
O ajuste fino adapta um modelo pronto a uma tarefa específica com novos exemplos de treinamento.
A geração aumentada por recuperação busca documentos relevantes e coloca esses documentos no contexto do modelo.
Os modelos menores são mais rápidos e mais baratos; os modelos maiores costumam ser mais capazes.
A velocidade de geração é medida em tokens por segundo.
O treinamento do modelo ajusta bilhões de parâmetros para que as previsões fiquem cada vez melhores.
As pessoas conversam com o modelo, o modelo responde, e a conversa inteira ocupa a janela de contexto.
`;

/** Texto inicial sugerido no simulador. */
export const TOKENIZER_SAMPLE =
  'O modelo de linguagem transforma o texto em tokens antes de responder. Paralelepípedo e inconstitucionalmente são palavras raras!';
