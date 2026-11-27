// @ts-check
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://cepre.unajma.edu.pe',
  env: {
    schema: {
      CEPU_API_URL: envField.string({ context: 'server', access: 'secret' }),
      CEPU_API_USER: envField.string({ context: 'server', access: 'secret' }),
      CEPU_API_PASSWORD: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});
