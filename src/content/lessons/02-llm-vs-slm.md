# LLM vs SLM

**SLM** (*Small Language Model*, Modelo de Linguagem Pequeno) é o "irmão menor" do LLM. A tecnologia é a mesma — Transformer, tokens, previsão do próximo token. O que muda é a **escala**.

| | SLM (pequeno) | LLM (grande) |
|---|---|---|
| Parâmetros | de ~100 milhões a ~10 bilhões | de dezenas a centenas de bilhões (ou mais) |
| Onde roda | celular, notebook, navegador, servidor simples | clusters de GPUs na nuvem |
| Memória | de algumas centenas de MB a alguns GB | dezenas a centenas de GB |
| Custo por resposta | muito baixo (ou zero, se local) | maior, normalmente pago por token |
| Velocidade | alta | menor (mais cálculo por token) |
| Privacidade | dados podem nunca sair do aparelho | dados vão para o provedor |
| Conhecimento geral | limitado | amplo |
| Raciocínio complexo | limitado | forte |

> A fronteira entre "pequeno" e "grande" não é oficial e muda com o tempo: um modelo de 7 bilhões de parâmetros já foi considerado grande; hoje é chamado de pequeno ou médio.

## Por que os SLMs ficaram tão bons?

- **Dados melhores**: treinar com textos mais limpos e didáticos rende mais por parâmetro.
- **Destilação**: um modelo grande "ensina" um pequeno, que aprende a imitar as respostas do professor.
- **Treinar por mais tempo**: SLMs modernos veem muito mais tokens por parâmetro do que antigamente.
- **Quantização**: permite rodar modelos pequenos com pouca memória (veja [Quantização](#/quantizacao)).

## Quando usar cada um

**SLM** brilha quando a tarefa é específica (classificar e-mails, extrair dados de notas fiscais, resumir chamados), quando é preciso funcionar offline, com baixa latência, com privacidade ou com custo mínimo.

**LLM** brilha em tarefas abertas: raciocínio em várias etapas, programação, redação longa, conhecimento amplo e situações imprevisíveis.

Na prática, muitas empresas usam os dois: um SLM rápido resolve a maior parte dos casos e **encaminha** os difíceis para um LLM.

<div data-sim="escolha-modelo"></div>
