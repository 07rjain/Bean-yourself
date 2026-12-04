import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { APP_NAME } from '../src/brand.js';
import { communityCatalog } from '../src/community-catalog.js';

const dist = new URL('../dist/', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('../qa/reference-catalog.json', import.meta.url), 'utf8'));
const template = await readFile(new URL('index.html', dist), 'utf8');
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const categoryNames = { images: 'Images', pdf: 'PDF', data: 'Data', developer: 'Developer', text: 'Text', design: 'Design', files: 'Files', utilities: 'Utilities', business: 'Business', social: 'Social', security: 'Security', media: 'Media' };

const unique = [...new Map([...Object.values(catalog).flat(), ...Object.values(communityCatalog).flat()].map(tool => [tool.slug, tool])).values()];
const routes = [
  ...unique.map(({ slug, name }) => ['tools/' + slug, name]),
  ...Object.entries(categoryNames).map(([id, name]) => [id, name + ' tools']),
  ['recent', 'Recent files'], ['favorites', 'Favorites'], ['privacy', 'Privacy'], ['settings', 'Settings'], ['about', 'About this project'],
];

await Promise.all(routes.map(async ([path, name]) => {
  const folder = new URL(path + '/', dist);
  const title = escape(name + ' · ' + APP_NAME);
  const description = escape(name + ' in your browser with ' + APP_NAME + '.');
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), template
    .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
    .replace(/(<meta name="description" content=")[^"]*/, (_, prefix) => prefix + description)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, prefix) => prefix + description));
}));
await writeFile(new URL('404.html', dist), template);
console.log('Generated ' + routes.length + ' direct-entry pages.');
