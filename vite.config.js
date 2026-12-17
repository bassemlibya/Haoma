import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const entry = (path) => fileURLToPath(new URL(path, import.meta.url));

// Multi-page static build: every page is its own HTML entry.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: entry('./index.html'),
        haomaOne: entry('./products/haoma-one/index.html'),
        downloads: entry('./downloads/index.html')
      }
    }
  }
});
