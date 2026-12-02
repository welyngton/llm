# Fine-tuning (ajuste fino)

**Fine-tuning** é continuar o treinamento de um modelo já pronto usando um conjunto **menor e específico** de exemplos, para mudar o seu **comportamento**.

O pré-treinamento ensina o modelo a "falar". O ajuste fino ensina **como** falar em uma situação particular.

## Para que serve

- **Estilo e tom**: responder sempre no jeito da sua marca.
- **Formato**: gerar sempre um JSON com certos campos, ou laudos num padrão fixo.
- **Tarefa específica**: classificar tickets, extrair dados, resumir no formato da empresa.
- **Vocabulário de domínio**: jargão jurídico, médico, financeiro.
- **Destilar**: fazer um modelo pequeno imitar um grande numa tarefa, para economizar.

## Para que **não** é a melhor escolha

- **Ensinar fatos que mudam** (preços, estoque, documentos internos): use [RAG](#/rag). Fatos aprendidos por ajuste ficam congelados e o modelo pode misturá-los ou alucinar.
- Quando um **bom prompt com exemplos** já resolve. Tente isso primeiro: é muito mais barato.

## Como é feito

1. Junte exemplos de **entrada → saída ideal** (centenas a milhares, de boa qualidade).
2. Treine o modelo nesses exemplos por algumas **épocas** (passadas pelos dados).
3. Avalie com exemplos que ficaram de fora do treino.

<div data-sim="fine-tuning"></div>

## Ajuste completo vs LoRA

No **ajuste completo**, todos os bilhões de parâmetros são atualizados. Isso exige muita memória (pesos, gradientes e estados do otimizador: ~16 bytes por parâmetro) e gera uma cópia inteira do modelo para cada ajuste.

**LoRA** (*Low-Rank Adaptation*) é a técnica mais popular de **ajuste eficiente** (PEFT):

- Os pesos originais ficam **congelados**.
- Para algumas matrizes, treinamos duas matrizes pequenas, **A** e **B**, cujo produto é somado ao peso original.
- O "rank" **r** controla o tamanho desses adaptadores (valores típicos: 8 a 64).
- O resultado é um **adaptador** de poucos MB que pode ser ligado e desligado sobre o modelo base.

**QLoRA** vai além: guarda o modelo base **quantizado em 4 bits** e treina adaptadores LoRA por cima, permitindo ajustar modelos grandes numa única GPU.

## Riscos

- **Esquecimento catastrófico**: ajustar demais pode fazer o modelo perder habilidades gerais (o simulador mostra "banco" perdendo o sentido de assento).
- **Sobreajuste**: com poucos exemplos, o modelo decora em vez de generalizar.
- **Qualidade dos dados**: o modelo aprende também os erros dos exemplos.
