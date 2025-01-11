import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
// TODO: Igra publicDir and user's publicDir
// TODO: Hide Igra vite config
export default defineConfig({
  plugins: [react()],
  server: {
    port: 1337,
  },
  define: {
    __BUILD: 'true',
  },
});
