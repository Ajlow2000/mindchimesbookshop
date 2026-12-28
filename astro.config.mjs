import { defineConfig, passthroughImageService } from 'astro/config';

export default defineConfig({
  site: process.env.ASTRO_SITE || 'https://www.mindchimesbookshop.com',
  base: process.env.ASTRO_BASE || '/',
  output: 'static',
  build: {
    format: 'directory',
  },
  image: {
    service: passthroughImageService(),
  },
});
