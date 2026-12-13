import { useEffect, useMemo, useState } from 'react';
import { Search, Sun, Moon, ExternalLink, Check, X } from 'lucide-react';
import { tools, ui, type Category, type Pricing, type Lang } from './data';
import { useReviews } from './reviews';
import { Stars, ReviewsDialog } from './Reviews';
import { CompareDialog } from './Compare';

const cats: Category[] = ['chat', 'image', 'coding', 'video', 'audio', 'productivity'];
const prices: Pricing[] = ['free', 'freemium', 'paid'];
const langs: Lang[] = ['en', 'ru', 'uz'];
const locales: Record<Lang, string> = { en: 'en-US', ru: 'ru-RU', uz: 'uz-UZ' };

function initialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang');
  return langs.includes(q as Lang) ? (q as Lang) : 'en';
}

const MAX_COMPARE = 4;

function initialPicked(): string[] {
  const raw = new URLSearchParams(window.location.search).get('compare');
  if (!raw) return [];
  const names = raw.split(',').filter((n) => tools.some((x) => x.name === n));
  return [...new Set(names)].slice(0, MAX_COMPARE);
}

function initialDark(): boolean {
  try {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
  } catch { /* storage unavailable */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [dark, setDark] = useState<boolean>(initialDark);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [price, setPrice] = useState<Pricing | 'all'>('all');
  const [picked, setPicked] = useState<string[]>(initialPicked);
  const [compareOpen, setCompareOpen] = useState(() => initialPicked().length >= 2);
  const [openTool, setOpenTool] = useState<string | null>(null);
  const { reviews, save, remove, stats } = useReviews();
  const t = ui[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* ignore */ }
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = lang;
    const url = new URL(window.location.href);
    if (lang === 'en') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
    window.history.replaceState(null, '', url);
  }, [lang]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (picked.length) url.searchParams.set('compare', picked.join(',')); else url.searchParams.delete('compare');
    window.history.replaceState(null, '', url);
  }, [picked]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((x) =>
      (cat === 'all' || x.category === cat) &&
      (price === 'all' || x.pricing === price) &&
      (!q || x.name.toLowerCase().includes(q) || x.desc.toLowerCase().includes(q)));
  }, [query, cat, price]);

  const toggle = (name: string) =>
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : p.length < MAX_COMPARE ? [...p, name] : p));
  const chosen = tools.filter((x) => picked.includes(x.name));

  const chip = (active: boolean) =>
    `glass-press rounded-full px-4 py-1.5 text-sm ${active
      ? 'glass-active text-white'
      : 'glass text-zinc-800 dark:text-zinc-100'}`;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6">
      <header className="glass flex items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2">
        <span className="text-xl font-bold tracking-tight">RET<span className="text-accent-500">int</span></span>
        <div className="flex items-center gap-2">
          <div className="glass flex overflow-hidden rounded-full" role="group" aria-label="Language">
            {langs.map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                className={`px-3 py-1.5 text-sm ${lang === l ? 'glass-active text-white' : 'text-zinc-700 dark:text-zinc-200'}`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button onClick={() => setDark(!dark)} aria-label={t.theme}
            className="glass glass-press rounded-full p-2.5">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <section className="py-12 sm:py-16">
        <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-xl text-zinc-600 dark:text-zinc-400">{t.sub}</p>
        <label className="relative mt-8 block max-w-xl">
          <span className="sr-only">{t.search}</span>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}
            className="glass w-full rounded-full py-3.5 pl-11 pr-5 placeholder:text-zinc-500 dark:placeholder:text-zinc-400" />
        </label>
      </section>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.category}>
          <button className={chip(cat === 'all')} onClick={() => setCat('all')}>{t.all}</button>
          {cats.map((c) => <button key={c} className={chip(cat === c)} onClick={() => setCat(c)}>{t[c]}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.pricing}>
          <button className={chip(price === 'all')} onClick={() => setPrice('all')}>{t.allPricing}</button>
          {prices.map((p) => <button key={p} className={chip(price === p)} onClick={() => setPrice(p)}>{t[p]}</button>)}
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{shown.length} {t.count}</p>
      </div>

      {shown.length === 0 ? (
        <p className="glass mt-10 rounded-3xl p-8 text-center text-zinc-700 dark:text-zinc-300">{t.empty}</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((x) => {
            const on = picked.includes(x.name);
            return (
              <li key={x.name} className={`glass flex flex-col rounded-3xl p-5 ${on ? 'ring-2 ring-accent-400' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{x.name}</h2>
                  <span className="rounded-full bg-white/50 px-2.5 py-0.5 text-xs text-accent-800 dark:bg-white/10 dark:text-accent-200">{t[x.pricing]}</span>
                </div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t[x.category]}</p>
                <p className="mt-3 flex-1 text-sm text-zinc-800 dark:text-zinc-200">{x.desc}</p>
                <button onClick={() => setOpenTool(x.name)} aria-label={`${t.rate}: ${x.name}`}
                  className="glass-press mt-3 flex items-center gap-2 self-start text-sm">
                  <Stars value={stats(x.name).avg} />
                  <span className="text-zinc-700 dark:text-zinc-300">
                    {stats(x.name).count ? `${stats(x.name).avg.toFixed(1)} (${stats(x.name).count})` : t.rate}
                  </span>
                </button>
                <div className="mt-4 flex items-center justify-between">
                  <a href={x.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-accent-600 hover:underline dark:text-accent-400">
                    {t.visit} <ExternalLink size={14} />
                  </a>
                  <button onClick={() => toggle(x.name)} aria-pressed={on}
                    className={`glass-press inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm ${on ? 'glass-active text-white' : 'glass'}`}>
                    {on && <Check size={14} />}{t.compare}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {openTool && (
        <ReviewsDialog tool={openTool} t={t} locale={locales[lang]}
          reviews={reviews.filter((r) => r.tool === openTool)}
          onSave={(rating, name, text) => save(openTool, rating, name, text)}
          onRemove={() => remove(openTool)}
          onClose={() => setOpenTool(null)} />
      )}

      {compareOpen && chosen.length >= 2 && (
        <CompareDialog items={chosen} stats={stats} t={t} escEnabled={!openTool}
          shareUrl={() => window.location.href}
          onRemove={toggle}
          onReviews={(n) => setOpenTool(n)}
          onClose={() => setCompareOpen(false)} />
      )}

      {picked.length > 0 && (
        <aside className="glass fixed inset-x-3 bottom-3 mx-auto flex max-w-5xl flex-wrap items-center gap-2 rounded-3xl p-3">
          <ul className="flex flex-1 flex-wrap gap-2">
            {chosen.map((x) => (
              <li key={x.name} className="glass inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1 text-sm">
                {x.name}
                <button onClick={() => toggle(x.name)} aria-label={`${t.removeFromCompare}: ${x.name}`} className="glass-press rounded-full p-1"><X size={14} /></button>
              </li>
            ))}
            {picked.length < 2 && <li className="self-center text-xs text-zinc-600 dark:text-zinc-400">{t.pick}</li>}
          </ul>
          <span className="text-xs text-zinc-600 dark:text-zinc-400">{picked.length}/{MAX_COMPARE} {t.selected}</span>
          <button onClick={() => setPicked([])} className="glass glass-press rounded-full px-3.5 py-1.5 text-sm">{t.clear}</button>
          <button onClick={() => setCompareOpen(true)} disabled={picked.length < 2}
            className="glass-active glass-press rounded-full px-4 py-1.5 text-sm text-white disabled:opacity-50">
            {t.compareNow} ({picked.length})
          </button>
        </aside>
      )}
    </div>
  );
}
