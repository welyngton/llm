// `vitest/config` estende a config do Vite com a chave `test`.
import { defineConfig } from 'vitest/config';

/**
 * Configuração do Vite.
 *
 * `base: './'` gera caminhos relativos no build, o que permite publicar o
 * site em qualquer subpasta (ex.: https://usuario.github.io/llm/) sem
 * precisar saber o nome do repositório. Como o app usa rotas com hash
 * (#/licao), não é necessário nenhum fallback de servidor.
 */
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
