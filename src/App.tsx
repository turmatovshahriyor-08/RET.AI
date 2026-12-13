import { useEffect, useMemo, useState } from 'react';
import { Search, Sun, Moon, ExternalLink, Check } from 'lucide-react';
import { tools, ui, type Category, type Pricing, type Lang } from './data';

const cats: Category[] = ['chat', 'image', 'coding', 'video', 'audio', 'productivity'];
const prices: Pricing[] = ['free', 'freemium', 'paid'];
const langs: Lang[] = ['en', 'ru', 'uz'];

function initialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang');
  return langs.includes(q as Lang) ? (q as Lang) : 'en';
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
  const [picked, setPicked] = useState<string[]>([]);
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

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((x) =>
      (cat === 'all' || x.category === cat) &&
      (price === 'all' || x.pricing === price) &&
      (!q || x.name.toLowerCase().includes(q) || x.desc.toLowerCase().includes(q)));
  }, [query, cat, price]);

  const toggle = (name: string) =>
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : p.length < 3 ? [...p, name] : p));
  const chosen = tools.filter((x) => picked.includes(x.name));

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition-colors ${active
      ? 'border-accent-600 bg-accent-600 text-white'
      : 'border-zinc-300 text-zinc-700 hover:border-accent-500 dark:border-zinc-700 dark:text-zinc-300'}`;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <span className="text-xl font-bold tracking-tight">RET<span className="text-accent-500">int</span></span>
        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-full border border-zinc-300 dark:border-zinc-700" role="group" aria-label="Language">
            {langs.map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                className={`px-3 py-1.5 text-sm ${lang === l ? 'bg-accent-600 text-white' : 'text-zinc-600 dark:text-zinc-300'}`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button onClick={() => setDark(!dark)} aria-label={t.theme}
            className="rounded-full border border-zinc-300 p-2 dark:border-zinc-700">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <section className="py-12 sm:py-16">
        <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-xl text-zinc-600 dark:text-zinc-400">{t.sub}</p>
        <label className="relative mt-8 block max-w-xl">
          <span className="sr-only">{t.search}</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}
            className="w-full rounded-xl border border-zinc-300 bg-transparent py-3 pl-10 pr-4 dark:border-zinc-700" />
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
        <p className="text-sm text-zinc-500">{shown.length} {t.count}</p>
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">{t.empty}</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((x) => {
            const on = picked.includes(x.name);
            return (
              <li key={x.name} className={`flex flex-col rounded-2xl border p-5 ${on ? 'border-accent-500' : 'border-zinc-200 dark:border-zinc-800'}`}>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{x.name}</h2>
                  <span className="rounded-full bg-accent-100 px-2 py-0.5 text-xs text-accent-800 dark:bg-accent-900 dark:text-accent-100">{t[x.pricing]}</span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">{t[x.category]}</p>
                <p className="mt-3 flex-1 text-sm text-zinc-700 dark:text-zinc-300">{x.desc}</p>
                <div className="mt-4 flex items-center justify-between">
                  <a href={x.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-accent-600 hover:underline dark:text-accent-400">
                    {t.visit} <ExternalLink size={14} />
                  </a>
                  <button onClick={() => toggle(x.name)} aria-pressed={on}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm ${on ? 'border-accent-600 bg-accent-600 text-white' : 'border-zinc-300 dark:border-zinc-700'}`}>
                    {on && <Check size={14} />}{t.compare}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {picked.length > 0 && (
        <aside className="fixed inset-x-0 bottom-0 border-t border-zinc-200 bg-white/95 p-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="mx-auto max-w-5xl overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead><tr>
                <th className="pr-4 font-normal text-zinc-500">{t.compare}</th>
                {chosen.map((x) => <th key={x.name} className="pr-4 font-semibold">{x.name}</th>)}
                <th className="text-right"><button onClick={() => setPicked([])} className="text-accent-600 dark:text-accent-400">{t.clear}</button></th>
              </tr></thead>
              <tbody>
                <tr><td className="pr-4 pt-1 text-zinc-500">{t.category}</td>{chosen.map((x) => <td key={x.name} className="pt-1 pr-4">{t[x.category]}</td>)}<td /></tr>
                <tr><td className="pr-4 pt-1 text-zinc-500">{t.pricing}</td>{chosen.map((x) => <td key={x.name} className="pt-1 pr-4">{t[x.pricing]}</td>)}<td /></tr>
              </tbody>
            </table>
            {picked.length < 2 && <p className="mt-1 text-xs text-zinc-500">{t.pick}</p>}
          </div>
        </aside>
      )}
    </div>
  );
}
