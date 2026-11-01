import { defineConfig } from 'vite';
export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    watch: {
      ignored: ['**/.browser-stage2*/**'],
      usePolling: process.env.VITE_USE_POLLING === 'true',
      interval: 300,
    },
  },
  preview: { port: 4173, strictPort: true },
});
