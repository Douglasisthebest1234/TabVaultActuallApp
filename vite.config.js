import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  root: 'client',
  // The website version lives in a sub-folder on GitHub Pages, so it uses relative links.
  base: mode === 'pages' ? './' : '/',
  plugins: [react()],
  build: { outDir: mode === 'pages' ? '../dist-pages' : '../dist', emptyOutDir: true },
  server: {
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:5174' },
  },
}));
