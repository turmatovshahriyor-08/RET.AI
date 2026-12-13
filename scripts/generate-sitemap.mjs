import { writeFileSync, mkdirSync } from 'node:fs';

const site = 'https://turmatovshahriyor-08.github.io/RET.AI/';
const urls = ['', '?lang=ru', '?lang=uz'].map((q) => site + q);
const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;

mkdirSync('dist', { recursive: true });
writeFileSync('dist/sitemap.xml', xml);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
console.log('sitemap.xml and robots.txt written to dist/');
