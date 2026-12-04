import { basename } from 'node:path';
import { defineConfig } from 'vite';

const env = process.env;
const assetBase = env.BEAN_YOURSELF_ASSET_BASE || env.JELLYKIT_ASSET_BASE || '/';

export default defineConfig({
  base: assetBase,
  define: {
    'import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG': JSON.stringify(
      env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG || env.VERCEL_OBSERVABILITY_CLIENT_CONFIG || '',
    ),
  },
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
    name: 'bean-yourself-page-metadata',
    transformIndexHtml(html, context) {
      if (basename(context.filename) !== 'index.html') return;
      const tags = [];
      const token = (env.BEAN_YOURSELF_WEBMCP_ORIGIN_TRIAL_TOKEN || env.JELLYKIT_WEBMCP_ORIGIN_TRIAL_TOKEN)?.trim();
      if (token) tags.push({ tag: 'meta', attrs: { 'http-equiv': 'origin-trial', content: token }, injectTo: 'head-prepend' });
      return { html, tags };
    },
  }],
});
