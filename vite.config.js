import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.JELLYKIT_ASSET_BASE || '/',
  build: {
    rolldownOptions: {
      input: ['index.html', 'diagram-renderer.html', 'person-segmentation-renderer.html'],
      output: {
        assetFileNames: asset => asset.names.includes('eng.traineddata.gz')
          ? 'assets/ocr/eng.traineddata.gz'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
  plugins: [{
    name: 'jellykit-webmcp-origin-trial',
    transformIndexHtml() {
      const token = process.env.JELLYKIT_WEBMCP_ORIGIN_TRIAL_TOKEN?.trim();
      if (token) return [{ tag: 'meta', attrs: { 'http-equiv': 'origin-trial', content: token }, injectTo: 'head-prepend' }];
    },
  }],
});
