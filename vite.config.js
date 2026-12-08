import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { githubFallbackPlugin } from './server/githubFallbackPlugin.js';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), githubFallbackPlugin()],
});
