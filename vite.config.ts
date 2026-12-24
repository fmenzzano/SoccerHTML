import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { APP } from './src/config/app';

/** Injeta nome e URL do jogo no HTML e no manifesto: o nome mora só em src/config/app.ts. */
function identidade(): Plugin {
  const manifesto = JSON.stringify({
    name: APP.nome,
    short_name: APP.nome,
    description: APP.descricao,
    lang: 'pt-BR',
    start_url: './',
    scope: './',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0b1f3a',
    theme_color: '#0b1f3a',
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  });
  return {
    name: 'identidade',
    transformIndexHtml: (html) =>
      html
        .replaceAll('%NOME%', APP.nome)
        .replaceAll('%DESCRICAO%', APP.descricao)
        .replaceAll('%URL%', APP.url),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.split('?')[0]?.endsWith('/manifest.webmanifest')) return next();
        res.setHeader('Content-Type', 'application/manifest+json');
        res.end(manifesto);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifesto });
    },
  };
}

export default defineConfig({
  base: APP.base,
  plugins: [react(), identidade()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
