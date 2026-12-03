import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.JELLYKIT_ASSET_BASE || '/',
  plugins: [{
    name: 'jellykit-webmcp-origin-trial',
    transformIndexHtml() {
      const token = process.env.JELLYKIT_WEBMCP_ORIGIN_TRIAL_TOKEN?.trim();
      if (token) return [{ tag: 'meta', attrs: { 'http-equiv': 'origin-trial', content: token }, injectTo: 'head-prepend' }];
    },
  }],
});
