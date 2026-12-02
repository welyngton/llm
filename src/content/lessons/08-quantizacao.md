# Quantização

**Quantizar** é guardar os pesos do modelo usando **menos bits** — por exemplo, trocar números de 16 bits por números de 4 bits.

É como reduzir a qualidade de uma foto para ela ocupar menos espaço: de longe parece igual, mas de perto alguns detalhes se perdem.

## Como funciona (versão simplificada)

Com 4 bits só existem 16 valores possíveis. Então:

1. Pegamos um **bloco** de pesos (ex.: 32 números).
2. Calculamos uma **escala**: o maior valor absoluto do bloco dividido pelo maior inteiro disponível.
3. Cada peso é dividido pela escala e **arredondado** para o inteiro mais próximo. Guardamos só o inteiro (4 bits) e a escala do bloco.
4. Na hora de usar, multiplicamos o inteiro pela escala para **reconstruir** um valor aproximado.

A diferença entre o valor original e o reconstruído é o **erro de quantização**.

<div data-sim="quantizacao"></div>

## Por que vale a pena

- **Memória**: de 16 para 4 bits, o modelo fica ~4× menor. Um modelo de 8B cai de ~16 GB para ~4,5 GB e passa a caber em um notebook.
- **Velocidade**: como a geração é limitada pela memória, ler menos bytes = mais [tokens por segundo](#/tokens-por-segundo).
- **Custo**: menos GPUs para servir o mesmo modelo.

## O preço

- Em **8 bits**, a perda de qualidade costuma ser imperceptível.
- Em **4–5 bits**, a perda é pequena e é o "ponto doce" mais popular para rodar modelos localmente.
- Em **2–3 bits**, a qualidade cai de forma notável, principalmente em modelos pequenos.

> Regra prática: muitas vezes um modelo **maior quantizado** é melhor do que um modelo **menor em precisão total** que ocupa a mesma memória.

## Formatos e termos que você vai ver

- **FP16 / BF16**: 16 bits, precisão "cheia" usada normalmente.
- **INT8 / INT4**: inteiros de 8 e 4 bits.
- **GGUF** (Q4_K_M, Q5_K_M, Q8_0…): formato popular para rodar em CPU/notebook. O número indica os bits.
- **GPTQ, AWQ**: métodos que escolhem a quantização de forma inteligente, usando dados de calibração para proteger os pesos mais importantes.
- **Quantização do KV cache**: além dos pesos, dá para guardar o cache com menos bits e caber contextos mais longos.

Volte à calculadora de memória e compare as precisões:

<div data-sim="memoria"></div>
