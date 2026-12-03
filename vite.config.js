import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.JELLYKIT_ASSET_BASE || '/',
});
