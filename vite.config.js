import { basename } from 'node:path';
import { defineConfig } from 'vite';

const env = process.env;
const assetBase = env.BEAN_YOURSELF_ASSET_BASE || env.JELLYKIT_ASSET_BASE || '/';
const vercelHost = env.VERCEL_ENV === 'production' ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL : env.VERCEL_URL;
const siteUrl = env.BEAN_YOURSELF_SITE_URL || (vercelHost ? `https://${vercelHost}` : '');

export default defineConfig({
  base: assetBase,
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
      if (siteUrl) {
        const imageUrl = new URL('share-card.png', siteUrl.replace(/\/?$/, '/')).href.replaceAll('&', '&amp;');
        html = html.replace(/(<meta property="og:image" content=")[^"]*/, (_, prefix) => prefix + imageUrl);
      }
      return { html, tags };
    },
  }],
});
