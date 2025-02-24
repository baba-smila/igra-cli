import { defineConfig } from '@core/config';
import path from 'path';

const config = defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@tests': path.resolve(__dirname, './tests'),
    },
  },
});

export default config;
