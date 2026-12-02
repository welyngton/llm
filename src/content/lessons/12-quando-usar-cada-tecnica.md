# Prompt, RAG ou fine-tuning?

Três formas de adaptar um modelo ao seu problema, da mais barata para a mais cara:

| | Engenharia de prompt | RAG | Fine-tuning |
|---|---|---|---|
| O que muda | as instruções | o **conhecimento** disponível na hora | o **comportamento** do modelo |
| Custo para começar | quase zero | médio (indexar documentos) | alto (dados + treino) |
| Atualizar | editar o texto | reindexar documentos | treinar de novo |
| Bom para | formato, tom, exemplos | fatos, documentos, dados que mudam | estilo, formato rígido, tarefa específica, reduzir custo |
| Reduz alucinação de fatos? | pouco | **muito** | pouco |

## Um roteiro prático

1. **Comece pelo prompt.** Instruções claras e alguns exemplos (*few-shot*) resolvem mais do que parece.
2. **Faltam informações?** O modelo não sabe sobre seus produtos, clientes ou documentos → **RAG**.
3. **O comportamento não fica consistente?** Formato, tom ou tarefa muito específica, mesmo com bons prompts → **fine-tuning**.
4. **Precisa baratear ou rodar localmente?** Ajuste um **SLM** para a tarefa e **quantize** para caber no hardware.

> Essas técnicas se combinam: é comum ter um modelo ajustado para o formato da empresa, que recebe documentos via RAG e é servido quantizado.

## Exemplos

- *"Quero um chatbot que responda sobre o manual do funcionário."* → **RAG**.
- *"Quero que todos os resumos sigam exatamente o modelo do jurídico."* → bons exemplos no prompt; se não bastar, **fine-tuning**.
- *"Quero classificar 1 milhão de e-mails por dia gastando pouco."* → **SLM com fine-tuning**, quantizado.
- *"Quero um assistente de programação para qualquer linguagem."* → **LLM** com bom prompt (e talvez RAG com a documentação do projeto).
