# Parâmetros e memória

Quando se diz que um modelo tem "8 bilhões de parâmetros" (8B), estamos falando da quantidade de **números ajustáveis** dentro da rede neural — os **pesos**. Eles são o resultado do treinamento: todo o "conhecimento" do modelo está codificado nesses números.

Pense em cada parâmetro como um botãozinho de volume. O treinamento gira bilhões de botões, aos pouquinhos, até que as previsões fiquem boas.

## Mais parâmetros = melhor?

Em geral, mais parâmetros dão mais capacidade: mais conhecimento, melhor raciocínio, mais idiomas. Mas cada parâmetro custa:

- **Memória** para guardá-lo.
- **Cálculo** a cada token gerado (cerca de 2 operações por parâmetro por token).
- **Energia e dinheiro**.

E a qualidade também depende muito dos **dados** e do **tempo de treino** — um modelo menor bem treinado pode vencer um maior mal treinado.

## Fazendo a conta da memória

Cada parâmetro é guardado com um certo número de bits:

| Formato | Bytes por parâmetro | Modelo de 8B ocupa |
|---|---|---|
| FP32 (32 bits) | 4 | ~32 GB |
| FP16 / BF16 (16 bits) | 2 | ~16 GB |
| INT8 (8 bits) | 1 | ~8 GB |
| INT4 (4 bits) | 0,5 | ~4 GB |

**Fórmula:** memória dos pesos ≈ nº de parâmetros × bytes por parâmetro.

Mas os pesos não são tudo. Durante o uso existe o **KV cache**: para não recalcular a atenção de todos os tokens anteriores a cada passo, o modelo guarda "chaves" e "valores" de cada token já lido, em cada camada. Ele cresce com o tamanho do contexto — e, em contextos longos, pode ocupar tanto quanto os próprios pesos.

<div data-sim="memoria"></div>

## Outros "parâmetros" que você vai encontrar

A palavra *parâmetro* também é usada (de forma meio confusa) para as **configurações de geração**, que você ajusta a cada pedido, sem mudar o modelo:

- **Temperatura**, **top-k** e **top-p** — veja a [lição de amostragem](#/temperatura-e-amostragem).
- **max_tokens** — limite de tokens na resposta.
- **Stop sequences** — textos que fazem a geração parar.
- **Penalidades de repetição/frequência/presença** — desencorajam o modelo de repetir palavras.
- **Seed** — semente do sorteio, para tentar reproduzir uma resposta.

E há os números da **arquitetura**, fixos para cada modelo: número de **camadas**, **dimensão oculta** (largura), número de **cabeças de atenção** e o tamanho máximo da **janela de contexto**.
