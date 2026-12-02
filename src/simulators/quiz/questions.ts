/**
 * Perguntas do quiz final. Para adicionar uma pergunta, basta incluir um
 * objeto nesta lista — a interface é gerada automaticamente.
 */
export interface Question {
  question: string;
  options: string[];
  /** Índice da opção correta em `options`. */
  answer: number;
  explanation: string;
  /** Slug da lição relacionada (para o link "rever lição"). */
  lesson: string;
}

export const QUESTIONS: Question[] = [
  {
    question: 'Qual é, no fundo, a tarefa de um LLM?',
    options: ['Buscar respostas em um banco de dados', 'Prever o próximo token de um texto', 'Copiar trechos da internet', 'Executar regras escritas por programadores'],
    answer: 1,
    explanation: 'Um LLM é treinado para prever o próximo token. Repetir isso em laço gera textos inteiros.',
    lesson: 'o-que-e-llm',
  },
  {
    question: 'Qual a principal diferença entre um LLM e um SLM?',
    options: ['SLMs só falam inglês', 'O número de parâmetros (e, com isso, custo e capacidade)', 'SLMs não usam tokens', 'LLMs não podem ser ajustados'],
    answer: 1,
    explanation: 'SLMs têm de milhões a poucos bilhões de parâmetros; LLMs, dezenas a centenas de bilhões.',
    lesson: 'llm-vs-slm',
  },
  {
    question: 'Por que palavras raras ocupam mais tokens?',
    options: ['Porque o modelo não gosta delas', 'Porque o tokenizador não aprendeu um token para elas e as quebra em pedaços', 'Porque têm acento', 'Não ocupam: cada palavra é sempre 1 token'],
    answer: 1,
    explanation: 'O vocabulário do BPE é formado pelos pedaços mais frequentes no treino; o resto é montado com pedaços menores.',
    lesson: 'tokens',
  },
  {
    question: 'Um modelo de 8 bilhões de parâmetros em FP16 ocupa aproximadamente…',
    options: ['8 MB', '1 GB', '16 GB', '128 GB'],
    answer: 2,
    explanation: '8 bilhões × 2 bytes (16 bits) = 16 GB, só para os pesos.',
    lesson: 'parametros',
  },
  {
    question: 'O que acontece quando a conversa passa do tamanho da janela de contexto?',
    options: ['O modelo fica mais lento, mas lembra de tudo', 'O texto mais antigo é cortado e o modelo deixa de "vê-lo"', 'O modelo aprende a conversa para sempre', 'O modelo trava'],
    answer: 1,
    explanation: 'O modelo só processa o que está dentro da janela. O que fica de fora simplesmente não existe para ele.',
    lesson: 'janela-de-contexto',
  },
  {
    question: 'Para respostas mais previsíveis e consistentes, você deve…',
    options: ['Aumentar a temperatura', 'Diminuir a temperatura', 'Aumentar a janela de contexto', 'Usar mais tokens por segundo'],
    answer: 1,
    explanation: 'Temperatura baixa concentra a probabilidade nos tokens favoritos.',
    lesson: 'temperatura-e-amostragem',
  },
  {
    question: 'O que mais limita os tokens por segundo na geração, em um computador pessoal?',
    options: ['A velocidade da internet', 'A largura de banda da memória', 'O tamanho da tela', 'O número de núcleos do processador apenas'],
    answer: 1,
    explanation: 'Cada novo token exige ler todos os pesos da memória; por isso tokens/s ≈ banda ÷ tamanho do modelo.',
    lesson: 'tokens-por-segundo',
  },
  {
    question: 'Quantizar um modelo de FP16 para 4 bits…',
    options: ['Aumenta a precisão das respostas', 'Reduz a memória para cerca de ¼, com pequena perda de qualidade', 'Treina o modelo de novo', 'Aumenta a janela de contexto'],
    answer: 1,
    explanation: 'Menos bits por peso = menos memória e mais velocidade, com algum erro de arredondamento.',
    lesson: 'quantizacao',
  },
  {
    question: 'Você quer que o modelo responda no estilo e formato da sua empresa. A técnica mais indicada é…',
    options: ['RAG', 'Fine-tuning', 'Aumentar a temperatura', 'Quantização'],
    answer: 1,
    explanation: 'Ajuste fino muda o comportamento (estilo, formato, tarefa). Para conhecimento que muda, prefira RAG.',
    lesson: 'fine-tuning',
  },
  {
    question: 'O que um banco vetorial faz de diferente de uma busca por palavras?',
    options: ['Guarda textos compactados', 'Encontra itens com significado parecido, mesmo sem palavras em comum', 'Treina o LLM com os documentos', 'Traduz os documentos'],
    answer: 1,
    explanation: 'Ele compara embeddings (vetores de significado), então "cão" encontra "cachorro".',
    lesson: 'bancos-vetoriais',
  },
  {
    question: 'Por que bancos vetoriais usam índices aproximados (IVF, HNSW)?',
    options: ['Para ficarem mais precisos', 'Para buscar em milhões de vetores rápido, aceitando perder um resultado ou outro', 'Porque vetores não podem ser comparados exatamente', 'Para gerar embeddings'],
    answer: 1,
    explanation: 'Comparar com todos os vetores é exato mas lento; índices ANN trocam um pouco de recall por muita velocidade.',
    lesson: 'bancos-vetoriais',
  },
  {
    question: 'Você quer que o modelo responda sobre documentos internos atualizados toda semana. A técnica mais indicada é…',
    options: ['RAG', 'Treinar um modelo do zero', 'Diminuir o top-p', 'Usar um SLM sem nenhuma adaptação'],
    answer: 0,
    explanation: 'RAG busca os documentos na hora da pergunta: basta atualizar a base, sem treinar nada.',
    lesson: 'rag',
  },
];
