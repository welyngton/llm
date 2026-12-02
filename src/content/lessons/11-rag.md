# RAG — Geração Aumentada por Recuperação

**RAG** (*Retrieval-Augmented Generation*) é a técnica de **buscar informações relevantes** em uma base de documentos e **colá-las no prompt** antes de o modelo responder.

É como fazer uma prova **com consulta**: em vez de depender só da memória (os parâmetros), o modelo recebe os trechos certos do livro junto com a pergunta.

## Por que usar

- O modelo **não conhece** seus documentos internos, nem nada posterior à data de corte do treino.
- **Reduz alucinações**: o modelo responde com base em texto real e pode **citar a fonte**.
- **Atualização fácil**: mudou um documento? Basta reindexar. Não precisa treinar nada.
- **Controle de acesso**: dá para buscar só nos documentos que aquele usuário pode ver.

## Como funciona

**Preparação (uma vez):**

1. **Dividir** os documentos em pedaços (*chunks*), por exemplo de 200 a 1.000 tokens.
2. Transformar cada pedaço num **embedding**: um vetor de números que representa o *significado* do texto. Textos com significados parecidos geram vetores próximos.
3. Guardar os vetores num **banco vetorial** (veja a [lição sobre bancos vetoriais](#/bancos-vetoriais)).

**A cada pergunta:**

4. Transformar a pergunta em embedding.
5. **Buscar** os *k* pedaços mais parecidos (similaridade de cosseno).
6. Montar o **prompt aumentado**: instruções + pedaços encontrados + pergunta.
7. O LLM **gera** a resposta.

<div data-sim="rag"></div>

> No simulador usamos **TF-IDF** (contagem de palavras importantes) no lugar de embeddings, para tudo rodar instantaneamente no navegador. O fluxo é o mesmo, mas ele não entende sinônimos — pergunte "Posso levar meu cachorro?" e veja a busca falhar, mesmo existindo um documento sobre animais de estimação. Embeddings reais resolvem exatamente isso — experimente a mesma ideia no [simulador de banco vetorial](#/bancos-vetoriais).

## Dicas para um bom RAG

- **Tamanho dos chunks**: pequenos demais perdem contexto; grandes demais trazem ruído.
- **Busca híbrida**: combinar palavras-chave (como o TF-IDF) com embeddings costuma funcionar melhor do que cada um sozinho.
- **Re-ranking**: um segundo modelo reordena os resultados da busca para escolher os melhores.
- **Instrua o modelo** a responder só com base no contexto e a dizer "não sei" quando a informação não estiver lá.
- **Avalie** a busca separadamente: se o trecho certo não foi recuperado, o LLM não tem como acertar.
