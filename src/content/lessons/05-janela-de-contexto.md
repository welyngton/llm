# Janela de contexto

A **janela de contexto** é a quantidade máxima de tokens que o modelo consegue considerar **de uma vez**. É a sua memória de curto prazo.

Tudo entra nessa janela:

- As instruções do sistema (*system prompt*).
- Todo o histórico da conversa (suas mensagens e as respostas do modelo).
- Documentos colados ou recuperados (RAG).
- A própria resposta que está sendo gerada.

Modelos atuais têm janelas que vão de alguns milhares até mais de um milhão de tokens.

## O modelo não "lembra" da conversa

Um ponto que surpreende muita gente: o modelo **não tem memória entre uma chamada e outra**. A cada nova mensagem, o aplicativo de chat reenvia **a conversa inteira**. Quando ela passa do limite, algo precisa sair — normalmente as mensagens mais antigas. O que sai da janela deixa de existir para o modelo.

<div data-sim="janela-contexto"></div>

## Estratégias para conversas longas

- **Janela deslizante**: descartar as mensagens mais antigas (o que o simulador mostra).
- **Resumo**: substituir trechos antigos por um resumo curto.
- **Memória externa / RAG**: guardar fatos fora do modelo e buscar só o que for relevante para cada pergunta.
- **Fixar o essencial**: manter informações críticas no *system prompt*.

## Janela maior não é bala de prata

- **Custo e velocidade**: mais tokens de entrada = mais cálculo e mais memória (KV cache).
- **"Perdido no meio"**: modelos tendem a prestar mais atenção ao começo e ao fim do contexto; informações no meio de um texto enorme podem ser ignoradas.
- **Ruído**: colocar documentos irrelevantes pode piorar a resposta.
