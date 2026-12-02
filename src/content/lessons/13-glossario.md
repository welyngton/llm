# Glossário

**Alucinação** — quando o modelo gera uma informação falsa com aparência de verdadeira.

**ANN** — *Approximate Nearest Neighbors*: busca de vizinhos aproximada, muito mais rápida que comparar com todos os vetores.

**Atenção** — mecanismo do Transformer que permite a cada token "olhar" para os outros e pesar quais importam mais.

**Batch (lote)** — várias requisições processadas juntas para aproveitar melhor o hardware.

**Banco vetorial** — banco de dados que guarda embeddings e encontra os mais parecidos com uma consulta.

**BPE** — *Byte Pair Encoding*, algoritmo que cria o vocabulário de tokens juntando os pares mais frequentes.

**Chunk** — pedaço de documento indexado no RAG.

**Destilação** — treinar um modelo pequeno (aluno) para imitar um grande (professor).

**Similaridade de cosseno** — medida de quão parecidos são dois vetores, pelo ângulo entre eles.

**Embedding** — vetor de números que representa o significado de um texto.

**Época** — uma passada completa pelos dados de treino.

**Fine-tuning (ajuste fino)** — continuar o treino de um modelo pronto com dados específicos.

**GGUF** — formato de arquivo popular para modelos quantizados que rodam em CPU e notebooks.

**HNSW** — índice vetorial em forma de grafo, o mais usado em bancos vetoriais.

**Inferência** — usar o modelo já treinado para gerar respostas (o oposto de treinar).

**IVF** — índice vetorial que agrupa vetores em clusters e só procura nos mais próximos.

**Janela de contexto** — máximo de tokens que o modelo considera de uma vez.

**KV cache** — memória que guarda chaves e valores da atenção dos tokens já processados, para acelerar a geração.

**LLM** — *Large Language Model*, modelo de linguagem grande.

**Logit** — pontuação bruta que o modelo dá a cada token antes de virar probabilidade.

**LoRA / QLoRA** — ajuste fino eficiente com adaptadores pequenos (QLoRA: com o modelo base em 4 bits).

**Parâmetros (pesos)** — os números ajustados no treino que formam o "conhecimento" do modelo.

**Pré-treinamento** — fase inicial em que o modelo aprende a prever o próximo token em trilhões de tokens.

**Prefill / Decode** — leitura do prompt (prefill) e geração token a token (decode).

**Prompt** — o texto de entrada enviado ao modelo.

**Quantização** — guardar os pesos com menos bits para economizar memória e ganhar velocidade.

**RAG** — *Retrieval-Augmented Generation*: buscar documentos e colocá-los no prompt.

**SLM** — *Small Language Model*, modelo de linguagem pequeno.

**Recall** — em busca vetorial, a fração dos resultados exatos que a busca aproximada encontrou.

**Softmax** — função que transforma logits em probabilidades que somam 1.

**System prompt** — instruções gerais que definem o papel e as regras do assistente.

**Temperatura** — controla a aleatoriedade da escolha dos tokens.

**Token** — unidade de texto que o modelo lê e gera.

**Tokens por segundo (TPS)** — velocidade de geração.

**Top-k / Top-p** — filtros que limitam quais tokens podem ser sorteados.

**Transformer** — arquitetura de rede neural usada por quase todos os LLMs modernos.

**TTFT** — *Time To First Token*: tempo até o primeiro token aparecer.
