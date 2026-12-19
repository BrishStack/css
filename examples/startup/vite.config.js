import { defineConfig } from 'vite';
import { brishstackCss } from '../../dist/vite.js';

export default defineConfig({
  plugins: [brishstackCss()],
});
