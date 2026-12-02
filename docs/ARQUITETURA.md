# Arquitetura e guia de manutenção

## Princípios

1. **Só navegador.** Não há servidor nem chamadas a APIs: tudo roda no cliente, então o site funciona no GitHub Pages (e offline, depois de carregado).
2. **Sem framework de UI.** TypeScript puro + uma pequena função `h()` (`src/lib/dom.ts`) para criar elementos. Qualquer pessoa que conheça JavaScript consegue manter.
3. **Conteúdo separado do código.** O texto das lições está em Markdown; o código só monta a página.
4. **Lógica separada da interface.** Cada simulador tem um arquivo de lógica pura (sem DOM), coberto por testes, e um `view.ts` que só cuida da interface.

## Fluxo de uma página

```
URL #/tokens
  → app/router.ts       lê a rota e avisa o main.ts
  → content/lessons.ts  encontra a lição "tokens"
  → app/pages.ts        converte o Markdown em HTML (biblioteca marked)
  → simulators/index.ts troca cada <div data-sim="..."> pelo simulador
```

Usamos **roteamento por hash** (`#/rota`) porque o GitHub Pages não tem fallback para SPAs: `/llm/tokens` daria 404, `/llm/#/tokens` sempre funciona. O Vite está com `base: './'`, então o build funciona em qualquer subpasta.

## Criando um simulador novo

1. Crie `src/simulators/meu-sim/`.
2. Escreva a lógica em `meu-sim/logica.ts` como funções puras (entrada → saída).
3. Escreva testes em `tests/meu-sim.test.ts`.
4. Crie `meu-sim/view.ts` exportando `createMeuSimulator(): HTMLElement`. Use os helpers de `lib/dom.ts`:
   - `simFrame(título, descrição, ...conteúdo)` — moldura padrão;
   - `slider({...})`, `select(...)`, `stat(...)` — controles e números;
   - `replaceChildren(el, ...)` — redesenhar uma área quando algo muda.
5. Registre em `src/simulators/index.ts` com um id.
6. Use em uma lição: `<div data-sim="id"></div>`.

Padrão usado em todas as views: o estado fica em variáveis locais, e uma função `render()` redesenha as partes dinâmicas sempre que um controle muda. Simples e previsível.

## Simplificações didáticas (importante para quem for editar)

| Simulador | O que é real | O que é simplificado |
|---|---|---|
| Tokenizador | Algoritmo BPE de verdade | Corpus minúsculo; caracteres em vez de bytes |
| Próxima palavra / Fine-tuning | Laço autorregressivo, distribuição do próximo token | Modelo de bigramas no lugar de um Transformer; "treino" = somar contagens |
| Amostragem | Softmax, temperatura, top-k, top-p exatamente como em produção | Logits inventados |
| Janela de contexto | Estratégia de janela deslizante | Tokens estimados como caracteres ÷ 4 |
| Memória | Fórmulas de pesos e KV cache | Configurações "típicas", não de um modelo real; folga fixa de 10% |
| Tokens/s | Limite por banda de memória | Eficiência fixa de 70%; ignora prefill, batch, etc. |
| Quantização | Quantização simétrica absmax por bloco | Métodos reais (GPTQ, AWQ, k-quants) são mais sofisticados |
| Banco vetorial | Cosseno, k-NN, índice IVF, recall | Embedding de 8 dimensões com nomes (léxico manual); clusters = tema dominante |
| Jogo da página inicial | Ideia de distribuição do próximo token | Probabilidades ilustrativas escritas à mão |
| RAG | Fluxo completo: indexar → buscar → montar prompt | TF-IDF no lugar de embeddings; nenhum LLM gera a resposta |

## Estilos

`src/styles/main.css` está dividido em seções (tokens, base, layout, lições, simuladores, responsivo). As cores são variáveis CSS com versão para modo escuro (`prefers-color-scheme`). Para mudar a identidade visual, altere apenas o bloco `:root`.

## Qualidade

- `npm run typecheck` — TypeScript em modo `strict`.
- `npm test` — testes da lógica.
- O workflow de CI roda os dois antes de publicar.
