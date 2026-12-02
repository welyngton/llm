# LLM na Prática

Guia interativo, em português, para aprender **como funcionam os modelos de linguagem**: o que é um LLM e um SLM, tokens, parâmetros, janela de contexto, temperatura, tokens por segundo, quantização, fine-tuning e RAG — com **simuladores** que rodam 100% no navegador.

🔗 **Site:** https://welyngton.github.io/llm/

## Conteúdo

| Lição | Simulador |
|---|---|
| Boas-vindas | Jogo "Pense como um LLM" |
| O que é um LLM? | Prever a próxima palavra (modelo de bigramas) |
| LLM vs SLM | Ajudante de escolha LLM/SLM |
| Tokens e tokenização | Tokenizador BPE treinado ao vivo |
| Parâmetros e memória | Calculadora de memória (pesos + KV cache) |
| Janela de contexto | Conversa que "esquece" mensagens antigas |
| Temperatura, top-k e top-p | Distribuição de probabilidade e sorteios |
| Tokens por segundo | Streaming na velocidade escolhida + calculadora por hardware |
| Quantização | Quantização de pesos ao vivo (bits, blocos, outliers) |
| Fine-tuning | Antes/depois do ajuste + calculadora de LoRA/QLoRA |
| Embeddings e bancos vetoriais | Mapa de significados, busca exata vs IVF, espaço ocupado |
| RAG | Busca TF-IDF + montagem do prompt aumentado |
| Prompt, RAG ou fine-tuning? | — |
| Glossário e Quiz | Quiz de revisão |

Também existe a página **Laboratório** (`#/laboratorio`) com todos os simuladores juntos.

## Como rodar localmente

Requisitos: Node.js 20+.

```bash
npm install
npm run dev        # servidor de desenvolvimento em http://localhost:5173
npm test           # testes da lógica dos simuladores (Vitest)
npm run build      # checa tipos e gera o site estático em dist/
npm run preview    # serve o dist/ localmente
```

## Estrutura de pastas

```
├── index.html                  # página única (SPA)
├── src/
│   ├── main.ts                 # ponto de entrada: layout + roteamento
│   ├── app/                    # roteador (hash), páginas, progresso
│   ├── content/
│   │   ├── lessons.ts          # catálogo e ordem das lições
│   │   └── lessons/*.md        # TEXTO das lições (Markdown)
│   ├── simulators/
│   │   ├── index.ts            # catálogo de simuladores (id → função)
│   │   └── <nome>/
│   │       ├── <logica>.ts     # cálculos puros, sem DOM (testados)
│   │       └── view.ts         # interface do simulador
│   ├── lib/                    # utilitários: DOM, formatação, aleatório
│   └── styles/main.css         # estilos (tema claro/escuro)
├── tests/                      # testes unitários da lógica
├── docs/ARQUITETURA.md         # decisões técnicas e guia de manutenção
└── .github/workflows/deploy.yml  # CI + deploy no GitHub Pages
```

## Tarefas comuns de manutenção

- **Editar o texto de uma lição:** altere o `.md` em `src/content/lessons/`.
- **Adicionar uma lição:** crie o `.md`, importe-o e registre em `src/content/lessons.ts`.
- **Colocar um simulador numa lição:** escreva `<div data-sim="ID"></div>` no Markdown (IDs em `src/simulators/index.ts`).
- **Criar um simulador:** veja o passo a passo em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).
- **Adicionar perguntas ao quiz:** edite `src/simulators/quiz/questions.ts`.

## Deploy

Todo push na branch `main` roda testes, build e publica no GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`). Em **Settings → Pages**, a fonte deve ser **GitHub Actions**.

## Aviso

Os simuladores são versões didáticas em miniatura. Os números (memória, velocidade, configurações de modelos) são estimativas de ordem de grandeza, não medições de um modelo específico.

## Licença

MIT — veja [LICENSE](LICENSE).
