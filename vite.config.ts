import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        // Prefer IPv4. On Windows, `localhost` can resolve to ::1 and the
        // proxy then fails with AggregateError / ECONNREFUSED.
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
});
