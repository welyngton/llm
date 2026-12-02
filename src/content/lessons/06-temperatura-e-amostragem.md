# Temperatura, top-k e top-p

A cada passo, o modelo calcula uma **pontuação** (*logit*) para cada token do vocabulário. Essas pontuações viram **probabilidades** através de uma função chamada *softmax*. Depois, um token é **sorteado**.

Os parâmetros de amostragem controlam esse sorteio:

## Temperatura

Divide as pontuações antes do softmax.

- **Temperatura baixa (ex.: 0,2)**: o favorito fica ainda mais favorito. Respostas previsíveis, consistentes e "secas".
- **Temperatura 1**: as probabilidades originais do modelo.
- **Temperatura alta (ex.: 1,5)**: as opções ficam mais parecidas entre si. Mais criatividade e variedade — e mais chance de absurdos.
- **Temperatura 0**: sempre escolhe o token mais provável (decodificação **gulosa**).

## Top-k

Considera **apenas os k tokens mais prováveis** e descarta o resto. Com k = 1, é igual à escolha gulosa.

## Top-p (nucleus sampling)

Ordena os tokens do mais ao menos provável e mantém o **menor grupo cuja soma das probabilidades atinge p**. Com p = 0,9, descarta a "cauda" de tokens improváveis que somam os últimos 10%.

A vantagem do top-p sobre o top-k é se adaptar: quando o modelo está confiante, sobram poucos candidatos; quando está em dúvida, sobram muitos.

<div data-sim="amostragem"></div>

## Valores comuns

| Uso | Temperatura | Top-p |
|---|---|---|
| Extração de dados, classificação, código | 0 – 0,3 | 1 |
| Assistente de uso geral | 0,5 – 0,8 | 0,9 – 1 |
| Escrita criativa, brainstorming | 0,9 – 1,2 | 0,9 – 0,95 |

> Dica: ajuste **ou** a temperatura **ou** o top-p, não os dois ao mesmo tempo — fica difícil entender o efeito de cada um.
