import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const site = 'https://turmatovshahriyor-08.github.io/RET.AI/';
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const slugify = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Load the real tool list from src/data.ts (works with any quoting or formatting)
const dataFile = resolve('.tmp/sitemap-data.mjs');
await build({ entryPoints: ['src/data.ts'], bundle: true, platform: 'node', format: 'esm', outfile: dataFile, logLevel: 'error' });
const { tools } = await import(pathToFileURL(dataFile).href);
const found = tools.map((t) => ({ name: t.name, desc: t.desc }));
if (!found.length) throw new Error('No tools found in src/data.ts');

// One static page per tool: same app, tool-specific title and description for search engines
const template = readFileSync('dist/index.html', 'utf8');
for (const t of found) {
  const slug = slugify(t.name);
  const url = `${site}tool/${slug}/`;
  const title = esc(`${t.name} — reviews, pricing & alternatives | RETint`);
  const desc = esc(`${t.name}: ${t.desc} See ratings, pricing and compare it with other AI tools on RETint.`);
  const page = template
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${desc}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${desc}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${desc}$2`);
  mkdirSync(`dist/tool/${slug}`, { recursive: true });
  writeFileSync(`dist/tool/${slug}/index.html`, page);
}
copyFileSync('dist/index.html', 'dist/404.html');

const urls = [site, `${site}?lang=ru`, `${site}?lang=uz`, ...found.map((t) => `${site}tool/${slugify(t.name)}/`)];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
writeFileSync('dist/sitemap.xml', xml);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
console.log(`sitemap.xml, robots.txt, 404.html and ${found.length} tool pages written to dist/`);
