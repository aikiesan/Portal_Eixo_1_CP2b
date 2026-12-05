import { defineConfig } from 'astro/config';

// Configuração pronta para publicação no GitHub Pages em:
// https://aikiesan.github.io/Portal_Eixo_1_CP2b/
// Se o portal passar a usar domínio próprio no futuro, atualize `site` e defina `base: '/'`.
export default defineConfig({
  site: 'https://aikiesan.github.io',
  base: '/Portal_Eixo_1_CP2b',
  output: 'static',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'pt-br',
    locales: ['pt-br', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
