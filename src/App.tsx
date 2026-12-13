import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Search, Sun, Moon, ExternalLink, Check, X, Heart, Sparkles } from 'lucide-react';
import { tools, ui, slugify, type Category, type Pricing, type Lang, type Tool } from './data';
import { useReviews } from './reviews';
import { useRate } from './rate';
import { useFavorites } from './favorites';
import { Stars, ReviewsDialog } from './Reviews';
import { CompareDialog } from './Compare';
import { Wizard } from './Wizard';
import { getToolDescription } from './descriptions';
import { AuthControls } from './AuthControls';

const cats: Category[] = ['chat', 'image', 'coding', 'video', 'audio', 'productivity', 'writing', 'research', 'design', 'marketing', 'education', 'automation', 'data', 'translation', 'cybersecurity', 'presentation', '3d', 'business'];
const prices: Pricing[] = ['free', 'freemium', 'paid'];
const priceRank = { free: 0, freemium: 1, paid: 2 } as const;
const langs: Lang[] = ['en', 'ru', 'uz'];
const locales: Record<Lang, string> = { en: 'en-US', ru: 'ru-RU', uz: 'uz-UZ' };
const MAX_COMPARE = 4;
type Sort = 'default' | 'rating' | 'name' | 'price';
const sorts: Sort[] = ['default', 'rating', 'name', 'price'];
const sortKey: Record<Sort, string> = { default: 'sortDefault', rating: 'sortRating', name: 'sortName', price: 'sortPrice' };

function initialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang');
  return langs.includes(q as Lang) ? (q as Lang) : 'en';
}

function initialPicked(): string[] {
  const raw = new URLSearchParams(window.location.search).get('compare');
  if (!raw) return [];
  const names = raw.split(',').filter((n) => tools.some((x) => x.name === n));
  return [...new Set(names)].slice(0, MAX_COMPARE);
}

function toolFromPath(): string | null {
  const m = window.location.pathname.match(/\/tool\/([^/]+)\/?$/);
  return (m && tools.find((x) => slugify(x.name) === m[1])?.name) || null;
}

interface ViewTransitionApi { startViewTransition: (update: () => void) => { ready: Promise<void> } }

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
  const [showAllCats, setShowAllCats] = useState(false);
  const [price, setPrice] = useState<Pricing | 'all'>('all');
  const [sort, setSort] = useState<Sort>('default');
  const [onlyFav, setOnlyFav] = useState(false);
  const [flags, setFlags] = useState<Record<'uz' | 'noVpn' | 'localPay', boolean>>({ uz: false, noVpn: false, localPay: false });
  const [picked, setPicked] = useState<string[]>(initialPicked);
  const [compareOpen, setCompareOpen] = useState(() => initialPicked().length >= 2);
  const [openTool, setOpenTool] = useState<string | null>(toolFromPath);
  const [wizard, setWizard] = useState(false);
  const { reviews, save, remove, stats, shared, loading: reviewsLoading } = useReviews();
  const { favs, toggle: toggleFav } = useFavorites();
  const rate = useRate();
  const t = ui[lang];
  const describe = (tool: Tool) => getToolDescription(tool, lang);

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

  // Theme switch: a circle grows from the button (View Transitions); other browsers get a short colour fade
  const toggleTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const next = !dark;
    const root = document.documentElement;
    const apply = () => { root.classList.toggle('dark', next); flushSync(() => setDark(next)); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }

    if (!('startViewTransition' in document)) {
      root.classList.add('theme-anim');
      apply();
      window.setTimeout(() => root.classList.remove('theme-anim'), 450);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = (document as unknown as ViewTransitionApi).startViewTransition(apply);
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => { /* transition skipped */ });
  };

  const closeTool = () => {
    setOpenTool(null);
    if (/\/tool\//.test(window.location.pathname)) {
      window.history.replaceState(null, '', import.meta.env.BASE_URL + window.location.search);
    }
  };

  const available = useMemo(() => ({
    uz: tools.some((x) => x.uz), noVpn: tools.some((x) => x.noVpn), localPay: tools.some((x) => x.localPay),
  }), []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tools.filter((x) =>
      (cat === 'all' || x.category === cat) &&
      (price === 'all' || x.pricing === price) &&
      (!onlyFav || favs.includes(x.name)) &&
      (!flags.uz || x.uz) && (!flags.noVpn || x.noVpn) && (!flags.localPay || x.localPay) &&
      (!q || x.name.toLowerCase().includes(q) || getToolDescription(x, lang).toLowerCase().includes(q) || t[x.category].toLowerCase().includes(q)));
    if (sort === 'rating') list.sort((a, b) => stats(b.name).avg - stats(a.name).avg);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'price') list.sort((a, b) => {
      const categoryOrder = priceRank[a.pricing] - priceRank[b.pricing];
      if (categoryOrder !== 0) return categoryOrder;
      const aPrice = a.priceUSD ?? Number.POSITIVE_INFINITY;
      const bPrice = b.priceUSD ?? Number.POSITIVE_INFINITY;
      return aPrice - bPrice || a.name.localeCompare(b.name);
    });
    return list;
  }, [query, cat, price, sort, onlyFav, favs, flags, stats, lang, t]);

  const toggle = (name: string) =>
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : p.length < MAX_COMPARE ? [...p, name] : p));
  const chosen = tools.filter((x) => picked.includes(x.name));

  const visibleCats = showAllCats ? cats : cats.slice(0, 6);
  const modalOpen = !!openTool || wizard || (compareOpen && chosen.length >= 2);
  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [modalOpen]);

  const priceText = (x: Tool) => {
    if (!x.priceUSD) return '';
    const usd = `${t.from} $${x.priceUSD}${t.perMonth}`;
    if (!rate) return usd;
    const uzs = (Math.round((x.priceUSD * rate) / 1000) * 1000).toLocaleString(locales[lang]);
    return `${usd} ≈ ${uzs} ${t.cur}`;
  };

  const chip = (active: boolean) =>
    `glass-press rounded-full px-4 py-1.5 text-sm ${active ? 'glass-active text-white' : 'glass text-zinc-800 dark:text-zinc-100'}`;
  const issueUrl = `https://github.com/turmatovshahriyor-08/RET.AI/issues/new?title=${encodeURIComponent('Tool suggestion: ')}&body=${encodeURIComponent('Name:\nWebsite:\nCategory:\nPricing (free / freemium / paid):\nWhy it should be listed:\n')}`;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6">
      <header className="glass flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-3xl py-2 pl-5 pr-2 sm:rounded-full">
        <span className="text-xl font-bold tracking-tight">RET<span className="text-accent-500">int</span></span>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <AuthControls t={t} />
          <div className="glass flex overflow-hidden rounded-full" role="group" aria-label="Language">
            {langs.map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                className={`px-3 py-1.5 text-sm ${lang === l ? 'glass-active text-white' : 'text-zinc-700 dark:text-zinc-200'}`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button onClick={toggleTheme} aria-label={t.theme} className="glass glass-press rounded-full p-2.5">
            <span key={dark ? 'sun' : 'moon'} className="theme-icon block">{dark ? <Sun size={18} /> : <Moon size={18} />}</span>
          </button>
        </div>
      </header>

      <section className="py-12 sm:py-16">
        <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-xl text-zinc-600 dark:text-zinc-400">{t.sub}</p>
        <div className="mt-8 flex max-w-xl flex-wrap gap-3">
          <label className="relative block min-w-[14rem] flex-1">
            <span className="sr-only">{t.search}</span>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}
              className="glass w-full rounded-full py-3.5 pl-11 pr-5 placeholder:text-zinc-500 dark:placeholder:text-zinc-400" />
          </label>
          <button onClick={() => setWizard(true)} className="glass-active glass-press inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-white">
            <Sparkles size={16} />{t.findMine}
          </button>
        </div>
      </section>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.category}>
          <button className={chip(cat === 'all')} onClick={() => setCat('all')}>{t.all}</button>
          {visibleCats.map((c) => <button key={c} className={chip(cat === c)} onClick={() => setCat(c)}>{t[c]}</button>)}
          <button className="rounded-full px-3 py-1.5 text-sm font-medium text-accent-700 hover:bg-white/40 dark:text-accent-300 dark:hover:bg-white/10" onClick={() => setShowAllCats((v) => !v)} aria-expanded={showAllCats}>{showAllCats ? t.lessCategories : `${t.moreCategories} (+${cats.length - 6})`}</button>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.pricing}>
          <button className={chip(price === 'all')} onClick={() => setPrice('all')}>{t.allPricing}</button>
          {prices.map((p) => <button key={p} className={chip(price === p)} onClick={() => setPrice(p)}>{t[p]}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className={chip(onlyFav)} aria-pressed={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>
            <span className="inline-flex items-center gap-1"><Heart size={14} />{t.favorites} ({favs.length})</span>
          </button>
          {(['uz', 'noVpn', 'localPay'] as const).filter((k) => available[k]).map((k) => (
            <button key={k} className={chip(flags[k])} aria-pressed={flags[k]} onClick={() => setFlags({ ...flags, [k]: !flags[k] })}>{t[k]}</button>
          ))}
          <label className="ml-auto flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            {t.sort}
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="glass rounded-full py-1.5 pl-3 pr-2 text-zinc-900 dark:text-zinc-100">
              {sorts.map((s) => <option key={s} value={s}>{t[sortKey[s]]}</option>)}
            </select>
          </label>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{shown.length} {t.count}</p>
      </div>

      {shown.length === 0 ? (
        <p className="glass mt-10 rounded-3xl p-8 text-center text-zinc-700 dark:text-zinc-300">{t.empty}</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((x) => {
            const on = picked.includes(x.name);
            const s = stats(x.name);
            const fav = favs.includes(x.name);
            return (
              <li key={x.name} className={`glass flex flex-col rounded-3xl p-5 ${on ? 'ring-2 ring-accent-400' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{x.name}</h2>
                  <div className="flex items-center gap-1">
                    <span className="rounded-full bg-white/50 px-2.5 py-0.5 text-xs text-accent-800 dark:bg-white/10 dark:text-accent-200">{t[x.pricing]}</span>
                    <button onClick={() => toggleFav(x.name)} aria-pressed={fav} aria-label={`${fav ? t.unsave : t.saveFav}: ${x.name}`} className="glass-press rounded-full p-1">
                      <Heart size={18} className={fav ? 'fill-pink-500 text-pink-500' : 'text-zinc-500'} />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t[x.category]}{x.uz ? ` · ${t.uz}` : ''}</p>
                <p className="mt-3 flex-1 text-sm text-zinc-800 dark:text-zinc-200">{describe(x)}</p>
                {x.priceUSD && <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">{priceText(x)}</p>}
                <button onClick={() => setOpenTool(x.name)} aria-label={`${t.rate}: ${x.name}`} className="glass-press mt-3 flex items-center gap-2 self-start text-sm">
                  <Stars value={s.avg} />
                  <span className="text-zinc-700 dark:text-zinc-300">{s.count ? `${s.avg.toFixed(1)} (${s.count})` : t.rate}</span>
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

      <footer className="mt-12 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
        <p>{t.priceNote}</p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <a href={issueUrl} target="_blank" rel="noopener noreferrer" className="underline">{t.suggest}</a>
          <a href="https://github.com/turmatovshahriyor-08/RET.AI" target="_blank" rel="noopener noreferrer" className="underline">{t.github}</a>
          {shared && <span>{t.reviews}: ✓</span>}
        </p>
      </footer>

      {wizard && <Wizard tools={tools} stats={stats} t={t} description={describe} picked={picked} onToggle={toggle} onClose={() => setWizard(false)} />}

      {openTool && (
        <ReviewsDialog key={openTool} tool={openTool} t={t} locale={locales[lang]} shared={shared} loading={reviewsLoading}
          reviews={reviews.filter((r) => r.tool === openTool)}
          onSave={(rating, name, text) => save(openTool, rating, name, text)}
          onRemove={() => remove(openTool)}
          onClose={closeTool} />
      )}

      {compareOpen && chosen.length >= 2 && (
        <CompareDialog items={chosen} stats={stats} t={t} description={describe} escEnabled={!openTool}
          shareUrl={() => window.location.href} priceText={priceText}
          onRemove={toggle} onReviews={(n) => setOpenTool(n)} onClose={() => setCompareOpen(false)} />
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
