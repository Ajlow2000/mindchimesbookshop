import { defineConfig, passthroughImageService } from 'astro/config';

export default defineConfig({
  site: 'https://www.mindchimesbookshop.com',
  output: 'static',
  build: {
    format: 'directory',
  },
  image: {
    service: passthroughImageService(),
  },
});
