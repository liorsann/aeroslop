import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    // The browser only ever talks to one origin, exactly like behind nginx in production.
    proxy: { '/api': process.env.BACKEND_URL ?? 'http://localhost:3000' },
  },
  build: { chunkSizeWarningLimit: 1500 },
  test: { environment: 'jsdom' },
});
