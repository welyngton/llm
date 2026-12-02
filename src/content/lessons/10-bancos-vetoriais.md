# Embeddings e bancos vetoriais

Imagine que você pergunta a um sistema "**meu cão está com febre**" e o documento certo se chama "**Vacinas importantes para cães e gatos**", ou "Veterinário 24 horas". Uma busca por palavras exatas pode falhar. Uma busca por **significado** acerta. É isso que embeddings e bancos vetoriais fazem — e eles são o motor do [RAG](#/rag).

## Embedding: o "endereço" de um significado

Um **embedding** é uma lista de números (um **vetor**) que representa o significado de um texto. Ele é calculado por um **modelo de embeddings**, uma rede neural treinada para que:

- textos com significados **parecidos** recebam vetores **próximos**;
- textos sobre assuntos **diferentes** recebam vetores **distantes**.

Pense num mapa: "cachorro" e "cão" moram na mesma rua; "pizza" mora em outro bairro; "Bitcoin" em outra cidade. A diferença é que o mapa real não tem 2 dimensões, e sim **centenas ou milhares** (384, 768, 1.536, 3.072…). Cada dimensão captura algum aspecto do significado, quase nunca algo com nome legível.

> Embeddings não são só para texto: existem embeddings de imagens, áudio e código — e até modelos que colocam texto e imagem no **mesmo** espaço, permitindo buscar fotos digitando uma frase.

## Medindo "proximidade"

As medidas mais usadas para comparar dois vetores:

| Medida | Ideia | Observação |
|---|---|---|
| **Similaridade de cosseno** | o ângulo entre os vetores (1 = mesma direção) | a mais comum para texto |
| **Produto escalar** | soma dos produtos de cada dimensão | igual ao cosseno se os vetores estiverem normalizados |
| **Distância euclidiana** | a distância "em linha reta" | menor = mais parecido |

## O banco vetorial

Um **banco vetorial** é um banco de dados especializado em guardar vetores e responder a uma pergunta: **"quais são os k vetores mais parecidos com este?"** (busca de *k vizinhos mais próximos*, ou *k-NN*).

Ele normalmente guarda, para cada item:

- o **vetor** (embedding);
- o **texto original** ou um link para ele;
- **metadados** (autor, data, departamento, permissões…), usados para **filtrar** a busca: "só documentos de 2025 do RH".

No simulador abaixo, os documentos já foram "inseridos" no banco. Digite uma consulta e veja os vizinhos mais próximos — repare que "alguém invadiu minha conta" encontra o texto sobre senhas e hackers sem nenhuma palavra em comum.

<div data-sim="banco-vetorial"></div>

## Por que não comparar com tudo? Índices aproximados (ANN)

Comparar a consulta com **todos** os vetores (busca exata, ou força bruta) funciona bem com milhares de itens. Com milhões ou bilhões, fica lento e caro. Por isso os bancos vetoriais usam **índices de vizinhos aproximados** (*ANN — Approximate Nearest Neighbors*): eles aceitam perder um ou outro resultado em troca de buscas **centenas de vezes mais rápidas**.

Os mais comuns:

- **IVF** (*Inverted File*): agrupa os vetores em **clusters**. Na busca, compara a consulta só com os centros dos clusters e depois só com os vetores dos clusters mais próximos (o parâmetro **nprobe**). É o que o simulador mostra.
- **HNSW** (*Hierarchical Navigable Small World*): monta um **grafo** em camadas ligando cada vetor aos seus vizinhos. A busca "navega" de vizinho em vizinho até chegar perto da consulta — como pedir informação na rua. É o índice mais popular hoje.
- **PQ** (*Product Quantization*) e **quantização binária**: **comprimem** os vetores (a mesma ideia da [quantização](#/quantizacao) de modelos), economizando memória.

A qualidade de um índice aproximado é medida pelo **recall**: de cada 10 resultados que a busca exata traria, quantos o índice achou? Ajustes como *nprobe* (IVF) ou *ef_search* (HNSW) trocam velocidade por recall.

## Ferramentas que você vai encontrar

- **Bancos dedicados:** Pinecone, Qdrant, Weaviate, Milvus, Chroma.
- **Extensões de bancos tradicionais:** pgvector (PostgreSQL), Elasticsearch/OpenSearch, Redis, MongoDB Atlas.
- **Bibliotecas:** FAISS, Annoy, hnswlib — fazem a busca, mas você cuida do armazenamento.

Para começar, um PostgreSQL com **pgvector** costuma bastar: você guarda vetores ao lado dos seus dados normais e usa SQL para filtrar.

## Cuidados práticos

- **Use o mesmo modelo de embeddings** para indexar e para consultar. Vetores de modelos diferentes não são comparáveis.
- **Trocou de modelo? Reindexe tudo.**
- **Chunking importa:** um vetor resume um pedaço inteiro de texto; pedaços enormes viram vetores "genéricos" demais.
- **Busca híbrida:** combinar busca vetorial com busca por palavras-chave ajuda com nomes próprios, códigos e siglas (ex.: "erro 0x80070005"), que embeddings às vezes confundem.
- **Similaridade não é verdade:** o vizinho mais próximo pode ser parecido e ainda assim não responder à pergunta. Por isso o LLM, no RAG, ainda precisa ler e julgar.
