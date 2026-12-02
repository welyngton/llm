# Tokens e tokenização

Modelos de linguagem não leem letras nem palavras: leem **tokens**. Um token é um pedaço de texto — pode ser uma palavra inteira (" casa"), um pedaço de palavra ("inconstitu" + "cional" + "mente"), um sinal de pontuação ou um espaço.

Antes de chegar ao modelo, o texto passa por um **tokenizador**, que faz duas coisas:

1. Quebra o texto em tokens.
2. Troca cada token por um **número** (o *id*) do seu vocabulário.

O modelo só enxerga a lista de números. A resposta também sai como números, que o tokenizador converte de volta em texto.

## Como o vocabulário é criado: BPE

A técnica mais comum é o **BPE** (*Byte Pair Encoding*):

1. Começa com cada caractere sendo um token.
2. Procura o **par de tokens vizinhos mais frequente** no texto de treino (ex.: "d" + "e").
3. Junta esse par num token novo ("de") — isso é um **merge**.
4. Repete milhares de vezes.

O resultado: pedaços frequentes viram um token só; palavras raras são montadas com vários pedaços. Vocabulários reais têm entre ~30 mil e ~250 mil tokens.

<div data-sim="tokenizador"></div>

## Por que isso importa para você

- **Custo**: APIs cobram por token (de entrada e de saída).
- **Limite**: a [janela de contexto](#/janela-de-contexto) é medida em tokens.
- **Velocidade**: o modelo gera um token por vez (veja [tokens por segundo](#/tokens-por-segundo)).
- **Idioma**: tokenizadores treinados majoritariamente com inglês "gastam" mais tokens em português. A mesma frase pode custar 20–50% a mais.
- **Erros curiosos**: como o modelo vê "morango" como um ou dois tokens, e não como letras, ele pode errar perguntas como "quantas letras r tem em morango?".

## Regra de bolso

Em inglês, **1 token ≈ 4 caracteres ≈ ¾ de palavra**. Em português, conte com um pouco mais de tokens: algo como **100 palavras ≈ 130–160 tokens**, dependendo do tokenizador.
