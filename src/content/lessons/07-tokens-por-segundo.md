# Tokens por segundo

**Tokens por segundo (tokens/s ou TPS)** é a métrica de velocidade de um modelo: quantos tokens ele consegue gerar a cada segundo.

Na prática, a experiência de velocidade tem duas partes:

1. **TTFT** (*Time To First Token*, tempo até o primeiro token): a espera antes de a resposta começar a aparecer. Nesse tempo o modelo lê o seu prompt inteiro (fase de **prefill**). Prompts longos = TTFT maior.
2. **Velocidade de geração** (fase de **decode**): depois que começa, quantos tokens/s aparecem.

Tempo total ≈ TTFT + (tokens da resposta ÷ tokens/s).

<div data-sim="velocidade"></div>

## Por que a memória manda na velocidade

Para gerar **cada** token, o hardware precisa ler **todos os pesos** do modelo da memória. Um modelo de 4 GB, por exemplo, exige ler 4 GB a cada token. Por isso, na geração, o gargalo costuma ser a **largura de banda da memória** (quantos GB/s ela entrega), e não o processador:

> **tokens/s ≈ largura de banda da memória ÷ tamanho do modelo**

Consequências práticas:

- Modelo **menor** → mais rápido.
- Modelo **quantizado** (menos bits) → menor → mais rápido.
- GPUs são rápidas em grande parte por terem memória muito mais rápida que a RAM comum.

## Outras coisas que influenciam

- **Lote (*batch*)**: servidores geram para vários usuários ao mesmo tempo. A vazão total sobe, mas cada usuário pode ver menos tokens/s.
- **Decodificação especulativa**: um modelo pequeno "chuta" vários tokens e o grande só confere — pode acelerar bastante.
- **Tamanho do contexto**: contextos longos aumentam o KV cache e deixam cada passo um pouco mais lento.

## Referência humana

Lemos algo como 4 palavras por segundo — cerca de **5 a 6 tokens/s**. Acima de ~15–20 tokens/s a geração já parece "instantânea" para leitura; para gerar código ou documentos longos, mais velocidade continua fazendo diferença.
