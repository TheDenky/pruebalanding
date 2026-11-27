// @ts-check
import { defineConfig, envField } from 'astro/config';

// Dirección pública del sitio. Por defecto, el dominio final (raíz).
// El workflow de GitHub las ajusta solas (p. ej. https://thedenky.github.io + /pruebalanding).
const site = process.env.SITE_URL || 'https://cepre.unajma.edu.pe';
const base = process.env.BASE_PATH || '/';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  env: {
    schema: {
      CEPU_API_URL: envField.string({ context: 'server', access: 'secret' }),
      CEPU_API_USER: envField.string({ context: 'server', access: 'secret' }),
      CEPU_API_PASSWORD: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});
