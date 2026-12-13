// Fails the build when catalog data is inconsistent. Run with: npm run check:data
import { tools, ui, slugify } from '../src/data';
import { getToolDescription } from '../src/descriptions';

const issues: string[] = [];
const names = new Set<string>();
const slugs = new Set<string>();

for (const x of tools) {
  if (names.has(x.name)) issues.push(`duplicate name: ${x.name}`);
  names.add(x.name);
  const slug = slugify(x.name);
  if (slugs.has(slug)) issues.push(`duplicate page slug: ${slug}`);
  slugs.add(slug);
  if (!/^https:\/\//.test(x.url)) issues.push(`${x.name}: url must start with https://`);
  if (x.priceUSD && x.pricing === 'free') issues.push(`${x.name}: marked free but has priceUSD`);
  const en = getToolDescription(x, 'en');
  for (const lang of ['ru', 'uz'] as const) {
    const d = getToolDescription(x, lang);
    if (!d || d === en) issues.push(`${x.name}: ${lang} description is missing or identical to English`);
  }
}

for (const lang of ['ru', 'uz'] as const) {
  const missing = Object.keys(ui.en).filter((k) => !(k in ui[lang]));
  const extra = Object.keys(ui[lang]).filter((k) => !(k in ui.en));
  if (missing.length) issues.push(`ui.${lang} is missing keys: ${missing.join(', ')}`);
  if (extra.length) issues.push(`ui.${lang} has unknown keys: ${extra.join(', ')}`);
}

if (issues.length) {
  console.error(`Data check failed (${issues.length}):\n- ${issues.join('\n- ')}`);
  process.exit(1);
}
console.log(`Data check passed: ${tools.length} tools, 3 languages.`);
