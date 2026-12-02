# O que é um LLM?

**LLM** é a sigla em inglês para *Large Language Model* — **Modelo de Linguagem Grande**.

Apesar de parecer mágica, a ideia central é surpreendentemente simples:

> Um LLM é um programa treinado para **prever o próximo pedaço de texto** (o próximo *token*), dado tudo o que veio antes.

Quando você pergunta "Qual a capital da França?", o modelo não "procura" a resposta em um banco de dados. Ele calcula qual token tem mais chance de vir depois da sua pergunta — "A", depois "capital", depois "é", depois "Paris"… — um de cada vez.

## Como ele gera um texto inteiro

A geração acontece em um **laço** (chamado de geração *autorregressiva*):

1. O texto de entrada é quebrado em **tokens**.
2. O modelo calcula a **probabilidade** de cada token possível ser o próximo.
3. Um token é **escolhido** (sorteado de acordo com as probabilidades).
4. Esse token é **colado no final** do texto, e voltamos ao passo 2.
5. O laço para quando o modelo gera um token especial de "fim" ou atinge um limite.

Experimente o laço no simulador abaixo. Ele usa um modelo de linguagem de brinquedo, que só olha a última palavra. Um LLM de verdade olha milhares de tokens anteriores ao mesmo tempo — é isso que permite respostas coerentes.

<div data-sim="proxima-palavra"></div>

## De onde vem o "conhecimento"?

O modelo aprende no **pré-treinamento**: ele lê uma quantidade gigantesca de texto (livros, sites, código — trilhões de tokens) e, a cada trecho, tenta prever a próxima palavra. Quando erra, seus **parâmetros** (números internos) são ajustados um pouquinho para errar menos da próxima vez.

Depois de bilhões desses ajustes, para prever bem o próximo token o modelo precisou "absorver" gramática, fatos, estilos de escrita, lógica e até um pouco de raciocínio.

Em seguida, normalmente acontece um **pós-treinamento** (ajuste com instruções e com feedback humano), que transforma o "completador de texto" em um **assistente** que segue instruções, conversa e recusa pedidos perigosos.

## O que está por dentro: o Transformer

Quase todos os LLMs modernos usam a arquitetura **Transformer** (2017). A peça-chave é o mecanismo de **atenção**: para cada token, o modelo "olha" para todos os tokens anteriores e decide quais são mais importantes para prever o próximo.

Na frase *"O cachorro não atravessou a rua porque **ele** estava cansado"*, a atenção ajuda o modelo a ligar "ele" a "cachorro", e não a "rua".

## Limitações importantes

- **Alucinação**: como o objetivo é gerar texto *plausível*, o modelo pode inventar fatos com total confiança.
- **Conhecimento congelado**: ele só sabe o que estava nos dados de treino (há uma *data de corte*). Para informações novas, usa-se [RAG](#/rag).
- **Memória limitada**: só enxerga o que cabe na [janela de contexto](#/janela-de-contexto).
- **Não é determinístico**: a mesma pergunta pode gerar respostas diferentes (veja [temperatura](#/temperatura-e-amostragem)).
