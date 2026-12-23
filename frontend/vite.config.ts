import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5191,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://localhost:8103', changeOrigin: true },
      '/ws-worksync': { target: 'ws://localhost:8103', ws: true },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
  },
});
