import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Search, ExternalLink, Check, X, Heart, Sparkles, PenLine, Trophy, Flame, Globe } from 'lucide-react';
import { tools, ui, slugify, fmtUsd, type Category, type Pricing, type Lang, type Tool } from './data';
import { useReviews } from './useReviews';
import { useRate } from './rate';
import { useFavorites } from './favorites';
import { Stars, ReviewsDialog } from './Reviews';
import { CompareDialog } from './Compare';
import { Wizard } from './Wizard';
import { getToolDescription } from './descriptions';
import { AuthControls } from './AuthControls';
import { TopSpotlight } from './TopSpotlight';
import { SortMenu } from './SortMenu';
import { ToolLogo } from './ToolLogo';

const cats: Category[] = ['chat', 'image', 'coding', 'video', 'audio', 'productivity', 'writing', 'research', 'design', 'marketing', 'education', 'automation', 'data', 'translation', 'cybersecurity', 'presentation', '3d', 'business'];
const prices: Pricing[] = ['free', 'freemium', 'paid'];
const rankStyle = (n: number) =>
  n === 1 ? 'bg-amber-400/40 text-amber-900 dark:text-amber-200'
  : n === 2 ? 'bg-zinc-300/70 text-zinc-800 dark:bg-zinc-400/30 dark:text-zinc-100'
  : n === 3 ? 'bg-orange-400/40 text-orange-900 dark:text-orange-200'
  : 'bg-white/60 text-zinc-800 dark:bg-white/10 dark:text-zinc-100';
const priceRank = { free: 0, freemium: 1, paid: 2 } as const;
const langs: Lang[] = ['en', 'ru', 'uz'];
const locales: Record<Lang, string> = { en: 'en-US', ru: 'ru-RU', uz: 'uz-UZ' };
const MAX_COMPARE = 4;
const PAGE_SIZE = 24; // cards drawn at once; the rest sit behind "Show more"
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

const categoryTerms: Record<Category, string[]> = {
  chat: ['chat', 'chatbot', 'assistant', 'yordamchi', 'suhbat', 'savol javob', 'общение', 'чат', 'ассистент', 'бот'],
  image: ['image', 'picture', 'photo', 'rasm', 'surat', 'изображение', 'картинка', 'фото'],
  coding: ['coding', 'code', 'programming', 'kod', 'dasturlash', 'программирование', 'код'],
  video: ['video', 'videо', 'ролик', 'видео'],
  audio: ['audio', 'voice', 'sound', 'ovoz', 'audio', 'голос', 'звук'],
  productivity: ['productivity', 'ish', 'office', 'производительность', 'офис'],
  writing: ['writing', 'write', 'yozish', 'matn', 'писать', 'текст'],
  research: ['research', 'tadqiqot', 'izlanish', 'поиск', 'исследование'],
  design: ['design', 'dizayn', 'дизайн'],
  marketing: ['marketing', 'маркетинг'],
  education: ['education', 'study', 'learning', "ta'lim", 'o‘qish', 'учёба', 'обучение'],
  automation: ['automation', 'avtomatlashtirish', 'автоматизация'],
  data: ['data', 'analytics', 'tahlil', 'данные', 'аналитика'],
  translation: ['translation', 'translate', 'tarjima', 'перевод'],
  cybersecurity: ['cybersecurity', 'security', 'kiberxavfsizlik', 'кибербезопасность'],
  presentation: ['presentation', 'slides', 'taqdimot', 'презентация', 'слайды'],
  '3d': ['3d', 'three dimensional', '3д', 'трёхмерный'],
  business: ['business', 'biznes', 'бизнес'],
};

function normalizeSearch(value: string): string {
  const cyrillic: Record<string, string> = { а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'e', ж:'j', з:'z', и:'i', й:'y', к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f', х:'x', ц:'ts', ч:'ch', ш:'sh', щ:'sh', ъ:'', ы:'i', ь:'', э:'e', ю:'yu', я:'ya' };
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[а-яё]/g, (letter) => cyrillic[letter] ?? letter)
    .replace(/['’‘`]/g, '').replace(/[^a-z0-9.$]+/g, ' ').trim();
}

function interpretSearch(query: string) {
  const q = normalizeSearch(query);
  const alternative = /\b(alt|alternative|instead|similar|replace|replacement|muqobil|muqobili|orniga|oxshash|boshqa|arzonroq|analog|analogues|zamena|vmesto|alternativa|pohozhi)\b/.test(q);
  const freeOnly = /\b(free|bepul|tekin|besplatno|besplatnyi)\b/.test(q);
  const cheap = /\b(cheap|cheaper|arzon|arzonroq|byudjet|budget|deshevle|nedorogoi)\b/.test(q);
  const money = q.match(/(?:\$\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:usd|dollar|dollars|доллар|долл|\$))/);
  let budget = money ? Number(money[1] ?? money[2]) : undefined;
  const source = tools.find((tool) => q.includes(normalizeSearch(tool.name)));
  let sourcePlan: number | undefined;
  if (source && !budget && source.plans?.length) {
    const plan = source.plans.find((p) => q.includes(normalizeSearch(p.name)));
    sourcePlan = plan?.usd ?? source.priceUSD;
    if (alternative) budget = sourcePlan;
  }
  const category = (Object.keys(categoryTerms) as Category[]).find((key) =>
    categoryTerms[key].some((term) => q.includes(normalizeSearch(term))));
  return { q, alternative, freeOnly, cheap, budget, source, category, smart: alternative || freeOnly || cheap || !!budget || (!!source && !!category) };
}

function matchesSearch(tool: Tool, query: string, lang: Lang): boolean {
  const intent = interpretSearch(query);
  if (!intent.smart) {
    const q = query.trim().toLowerCase();
    return !q || tool.name.toLowerCase().includes(q) || getToolDescription(tool, lang).toLowerCase().includes(q);
  }
  if (intent.source && intent.alternative) {
    if (tool.name === intent.source.name || tool.category !== intent.source.category) return false;
  } else if (intent.source && intent.category && tool.category !== intent.category) return false;
  if (intent.category && tool.category !== intent.category) return false;
  if (intent.freeOnly && tool.pricing === 'paid') return false;
  if (intent.budget !== undefined && (tool.priceUSD ?? (tool.pricing !== 'paid' ? 0 : Number.POSITIVE_INFINITY)) > intent.budget) return false;
  if (intent.cheap && !intent.freeOnly && intent.budget === undefined && tool.pricing === 'paid' && tool.priceUSD === undefined) return false;
  return true;
}

// First visit: light theme. After that, whatever the person last chose.
function initialDark(): boolean {
  try {
    return localStorage.getItem('theme') === 'dark';
  } catch {
    return false;
  }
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
  const [onlyTop, setOnlyTop] = useState(false);
  const [onlyTrending, setOnlyTrending] = useState(false);
  const [pageState, setPageState] = useState({ sig: '', n: PAGE_SIZE });
  const [flags, setFlags] = useState<Record<'uz' | 'noVpn' | 'localPay', boolean>>({ uz: false, noVpn: false, localPay: false });
  const [picked, setPicked] = useState<string[]>(initialPicked);
  const [compareOpen, setCompareOpen] = useState(() => initialPicked().length >= 2);
  const [openTool, setOpenTool] = useState<string | null>(toolFromPath);
  const [wizard, setWizard] = useState(false);
  const { reviews, save, remove, stats, shared, loading: reviewsLoading } = useReviews();
  const { favs, toggle: toggleFav } = useFavorites();
  const openToolDialog = (name: string) => setOpenTool(name);
  const rate = useRate();
  const t = ui[lang];
  const describe = (tool: Tool) => getToolDescription(tool, lang);
  const topTools = useMemo(() => tools.filter((x) => x.topRank !== undefined).sort((a, b) => (a.topRank ?? 0) - (b.topRank ?? 0)), []);
  // Calculate each tool's rating once; avoid rescanning reviews inside the sort comparator.
  const ratingStats = useMemo(() => new Map(tools.map((tool) => [tool.name, stats(tool.name)])), [stats]);

  const headerRef = useRef<HTMLElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const [docked, setDocked] = useState(false);
  const themeChosen = useRef(false);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    // Only an explicit choice is saved, so a first visit never counts as a decision
    if (!themeChosen.current) return;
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

  // Scrolling down: the big title fades and shrinks away while a compact copy settles into the header
  useEffect(() => {
    const header = headerRef.current;
    const wrap = titleWrapRef.current;
    const h1 = heroTitleRef.current;
    if (!header || !wrap || !h1) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let isDocked = false;
    const update = () => {
      raf = 0;
      const headerBottom = header.getBoundingClientRect().bottom;
      const box = wrap.getBoundingClientRect(); // the wrapper is never transformed, so this cannot feed back into itself
      // 0 while the title is fully below the header, 1 once it has slid underneath it
      const p = Math.min(1, Math.max(0, 1 - (box.bottom - headerBottom) / Math.max(box.height, 1)));
      h1.style.setProperty('--p', reduce.matches ? '0' : p.toFixed(3));
      const next = isDocked ? p > 0.35 : p > 0.55; // a little hysteresis stops flicker around the threshold
      if (next !== isDocked) { isDocked = next; setDocked(next); }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [lang]);

  const scrollToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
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

  // Trending AI: places 1-10 from fitAI's own reviews. Average rating, pulled toward the overall mean for tools with
  // few reviews (weight of 3 reviews), so one lucky 5-star cannot beat a tool that many people rated highly.
  const trendOrder = useMemo(() => {
    const rated = tools.map((x) => ({ name: x.name, ...(ratingStats.get(x.name) ?? { avg: 0, count: 0 }) })).filter((e) => e.count > 0);
    if (!rated.length) return [];
    const total = rated.reduce((sum, e) => sum + e.count, 0);
    const mean = rated.reduce((sum, e) => sum + e.avg * e.count, 0) / total;
    const WEIGHT = 3;
    return rated
      .map((e) => ({ ...e, score: (e.avg * e.count + mean * WEIGHT) / (e.count + WEIGHT) }))
      .sort((a, b) => b.score - a.score || b.count - a.count || b.avg - a.avg || a.name.localeCompare(b.name))
      .slice(0, 10)
      .map((e) => e.name);
  }, [ratingStats]);

  const shown = useMemo(() => {
    const intent = interpretSearch(query);
    const list = tools.filter((x) =>
      (cat === 'all' || x.category === cat) &&
      (price === 'all' || x.pricing === price) &&
      (!onlyFav || favs.includes(x.name)) &&
      (!onlyTop || x.topRank !== undefined) &&
      (!onlyTrending || trendOrder.includes(x.name)) &&
      (!flags.uz || x.uz) && (!flags.noVpn || x.noVpn) && (!flags.localPay || x.localPay) &&
      (!query.trim() || matchesSearch(x, query, lang) ||
        (!intent.smart && t[x.category].toLowerCase().includes(query.trim().toLowerCase()))));
    if (intent.alternative || intent.cheap || intent.budget !== undefined) {
      const cost = (tool: Tool) => tool.priceUSD ?? (tool.pricing !== 'paid' ? 0 : Number.POSITIVE_INFINITY);
      list.sort((a, b) => cost(a) - cost(b) || a.name.localeCompare(b.name));
    }
    if (onlyTrending && sort === 'default' && !intent.alternative && !intent.cheap && intent.budget === undefined) list.sort((a, b) => trendOrder.indexOf(a.name) - trendOrder.indexOf(b.name));
    if (onlyTop && sort === 'default' && !intent.alternative && !intent.cheap && intent.budget === undefined) list.sort((a, b) => (a.topRank ?? 99) - (b.topRank ?? 99));
    if (sort === 'rating') list.sort((a, b) => (ratingStats.get(b.name)?.avg ?? 0) - (ratingStats.get(a.name)?.avg ?? 0));
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'price') list.sort((a, b) => {
      const categoryOrder = priceRank[a.pricing] - priceRank[b.pricing];
      if (categoryOrder !== 0) return categoryOrder;
      const aPrice = a.priceUSD ?? Number.POSITIVE_INFINITY;
      const bPrice = b.priceUSD ?? Number.POSITIVE_INFINITY;
      return aPrice - bPrice || a.name.localeCompare(b.name);
    });
    return list;
  }, [query, cat, price, sort, onlyFav, onlyTop, onlyTrending, trendOrder, favs, flags, ratingStats, lang, t]);

  // Draw a page of cards at a time; any change of filter or language starts again from the first page
  const sig = [query, cat, price, sort, onlyFav, onlyTop, onlyTrending, flags.uz, flags.noVpn, flags.localPay, lang].join('|');
  const visibleCount = pageState.sig === sig ? pageState.n : PAGE_SIZE;
  const visible = shown.slice(0, visibleCount);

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
    const usd = `${t.from} $${fmtUsd(x.priceUSD)}${t.perMonth}`;
    if (!rate) return usd;
    const uzs = (Math.round((x.priceUSD * rate) / 1000) * 1000).toLocaleString(locales[lang]);
    return `${usd} ≈ ${uzs} ${t.cur}`;
  };

  const toggleTheme = () => {
    themeChosen.current = true;
    const next = !dark;
    const root = document.documentElement;
    // Change the DOM synchronously so the view transition captures the new theme
    const apply = () => { root.classList.toggle('dark', next); flushSync(() => setDark(next)); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
    // A page-wide animation freezes weaker phones, so touch devices switch instantly
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) { apply(); return; }
    if (document.startViewTransition) { document.startViewTransition(apply); return; }
    root.classList.add('theme-anim');
    apply();
    window.setTimeout(() => root.classList.remove('theme-anim'), 450);
  };

  const chip = (active: boolean) =>
    `glass-press rounded-full px-4 py-1.5 text-sm ${active ? 'glass-active text-white' : 'glass text-zinc-800 dark:text-zinc-100'}`;
  const issueUrl = `https://github.com/turmatovshahriyor-08/RET.AI/issues/new?title=${encodeURIComponent('Tool suggestion: ')}&body=${encodeURIComponent('Name:\nWebsite:\nCategory:\nPricing (free / freemium / paid):\nWhy it should be listed:\n')}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-3 pb-36 pt-3 sm:px-5 sm:pb-32 sm:pt-5 lg:px-8">
      <header ref={headerRef} className="glass sticky top-2 z-40 flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl px-3 py-2 sm:top-3 sm:rounded-full sm:pl-5 sm:pr-2">
        <div className="flex shrink-0 items-center gap-2" aria-label="fitAI">
          <img src={import.meta.env.BASE_URL + 'fitai-logo.svg'} alt="" className="h-9 w-9 rounded-xl shadow-sm" />
          <span className="text-xl font-bold tracking-tight">fit<span className="text-accent-500">AI</span></span>
        </div>
        <button type="button" onClick={scrollToTop} data-docked={docked} tabIndex={docked ? 0 : -1} aria-hidden={!docked} aria-label={t.toTop}
          className="dock-title min-w-0 flex-1 truncate px-2 text-center text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:text-base">
          {t.title}
        </button>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <AuthControls t={t} lang={lang} onLangChange={setLang} dark={dark} onToggleTheme={toggleTheme} />
        </div>
      </header>

      <section className="py-9 sm:py-12 lg:py-16">
        <div ref={titleWrapRef}>
          <h1 ref={heroTitleRef} className="hero-title max-w-2xl text-[clamp(1.8rem,5vw,3rem)] font-bold leading-tight tracking-tight">{t.title}</h1>
        </div>
        <p className="mt-4 max-w-xl text-zinc-600 dark:text-zinc-400">{t.sub}</p>
        <TopSpotlight tools={topTools} t={t} describe={describe} stats={stats} onOpen={openToolDialog} />
        <div className="mt-4 flex w-full max-w-2xl flex-col gap-3 sm:flex-row sm:flex-wrap">
          <div className="relative block min-w-0 flex-1 sm:min-w-[14rem]">
            <label htmlFor="tool-search" className="sr-only">{t.search}</label>
            {/* z-10 keeps the icon above the blurred glass; otherwise the blur smears it away */}
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-zinc-600 dark:text-zinc-300" size={18} />
            <input id="tool-search" type="text" inputMode="search" enterKeyHint="search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}
              className="glass min-h-12 w-full rounded-full py-3.5 pl-11 pr-12 placeholder:text-zinc-500 dark:placeholder:text-zinc-400" />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={t.clearSearch}
                className="glass-press absolute right-1.5 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10">
                <X size={16} />
              </button>
            )}
          </div>
          <button type="button" onClick={() => { setOnlyTop((v) => !v); setOnlyTrending(false); }} aria-pressed={onlyTop}
            className={`glass-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium ${onlyTop ? 'glass-active text-white' : 'glass text-zinc-800 dark:text-zinc-100'}`}>
            <Trophy size={16} className={onlyTop ? '' : 'text-amber-500'} />{t.topAI}
          </button>
          <button type="button" onClick={() => { setOnlyTrending((v) => !v); setOnlyTop(false); }} aria-pressed={onlyTrending}
            className={`glass-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium ${onlyTrending ? 'glass-active text-white' : 'glass text-zinc-800 dark:text-zinc-100'}`}>
            <Flame size={16} className={onlyTrending ? '' : 'text-orange-500'} />{t.trending}
          </button>
          <button onClick={() => setWizard(true)} className="glass-active glass-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm text-white">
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
          <div className="ml-auto flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <span aria-hidden="true">{t.sort}</span>
            <SortMenu label={t.sort} value={sort} onChange={setSort} options={sorts.map((v) => ({ value: v, label: t[sortKey[v]] }))} />
          </div>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{shown.length} {t.count}</p>
        {onlyTop && <p className="glass inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs text-zinc-700 dark:text-zinc-300"><Trophy size={14} className="shrink-0 text-amber-500" />{t.topHint}</p>}
        {onlyTrending && (
          <p className="glass inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl px-3.5 py-2 text-xs text-zinc-700 dark:text-zinc-300" aria-live="polite">
            <Flame size={14} className="shrink-0 text-orange-500" />
            {trendOrder.length > 0 && <span>{t.trendingHint} <b className="font-semibold">{trendOrder.length}/10 {t.trendingPlaces}</b></span>}
            {!shared && <span>{t.trendingLocal}</span>}
          </p>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="glass mt-10 rounded-3xl p-8 text-center text-zinc-700 dark:text-zinc-300">{onlyTrending && trendOrder.length === 0 ? t.trendingNone : t.empty}</p>
      ) : (
        <>
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {visible.map((x) => {
            const on = picked.includes(x.name);
            const s = ratingStats.get(x.name) ?? { avg: 0, count: 0 };
            const fav = favs.includes(x.name);
            return (
              <li key={x.name} className={`card-lazy glass flex flex-col rounded-3xl p-5 ${on ? 'ring-2 ring-accent-400' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-semibold">
                    {onlyTrending && <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${rankStyle(trendOrder.indexOf(x.name) + 1)}`} title={`#${trendOrder.indexOf(x.name) + 1}`}>#{trendOrder.indexOf(x.name) + 1}</span>}
                    {onlyTop && x.topRank !== undefined && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-amber-400/30 px-1.5 text-xs font-bold text-amber-900 dark:text-amber-200" title={`Top ${x.topRank}`}>#{x.topRank}</span>}
                    {x.name}
                  </h2>
                  <div className="flex items-center gap-1">
                    <span className="rounded-full bg-white/50 px-2.5 py-0.5 text-xs text-accent-800 dark:bg-white/10 dark:text-accent-200">{t[x.pricing]}</span>
                    <button onClick={() => toggleFav(x.name)} aria-pressed={fav} aria-label={`${fav ? t.unsave : t.saveFav}: ${x.name}`} className="glass-press rounded-full p-1">
                      <Heart size={18} className={fav ? 'fill-pink-500 text-pink-500' : 'text-zinc-500'} />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t[x.category]}{x.uz ? ` · ${t.uz}` : ''}</p>
                {onlyTop && x.webShare !== undefined && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300"><Globe size={13} className="shrink-0" /><b className="font-semibold">{x.webShare}%</b> {t.webShare}</p>
                )}
                <div className="mt-3 flex min-h-24 flex-1 items-center justify-between gap-4">
                  <p className="min-w-0 flex-1 text-sm text-zinc-800 dark:text-zinc-200">{describe(x)}</p>
                  <ToolLogo tool={x} hue={(x.name.length * 29) % 360} className="h-16 w-16" />
                </div>
                {x.priceUSD && <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">{priceText(x)}{!x.plans && ` (${t.priceApprox})`}</p>}
                {x.plans && (
                  <div className="mt-2">
                    <ul className="flex flex-wrap gap-1.5" aria-label={t.plans}>
                      {x.plans.map((pl) => (
                        <li key={pl.name} className="rounded-full bg-white/50 px-2.5 py-1 text-xs text-zinc-800 dark:bg-white/10 dark:text-zinc-100">{pl.name} <b className="font-semibold">${fmtUsd(pl.usd)}</b></li>
                      ))}
                    </ul>
                    <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-400">{t.priceChecked}</p>
                  </div>
                )}
                <button onClick={() => openToolDialog(x.name)} aria-label={`${t.rate}: ${x.name}`}
                  className="glass glass-press mt-3 flex min-h-11 w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl px-4 py-2 text-sm">
                  <span className="inline-flex items-center gap-2">
                    <Stars value={s.avg} />
                    {s.count > 0 && <span className="font-medium text-zinc-800 dark:text-zinc-100">{s.avg.toFixed(1)} ({s.count})</span>}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-accent-700 dark:text-accent-300"><PenLine size={15} />{t.rate}</span>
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
        {shown.length > visibleCount && (
          <div className="mt-6 flex justify-center">
            <button type="button" onClick={() => setPageState({ sig, n: visibleCount + PAGE_SIZE })}
              className="glass glass-press min-h-12 rounded-full px-6 text-sm font-medium text-zinc-800 dark:text-zinc-100">
              {t.showMore} ({shown.length - visibleCount})
            </button>
          </div>
        )}
        </>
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
          onRemove={toggle} onReviews={openToolDialog} onClose={() => setCompareOpen(false)} />
      )}

      {picked.length > 0 && (
        <aside className="glass fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-6xl flex-col gap-2 rounded-2xl p-2.5 sm:inset-x-4 sm:bottom-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:rounded-3xl sm:p-3">
          <ul className="flex w-full min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
            {chosen.map((x) => (
              <li key={x.name} className="glass inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1 text-sm">
                {x.name}
                <button onClick={() => toggle(x.name)} aria-label={`${t.removeFromCompare}: ${x.name}`} className="glass-press rounded-full p-1"><X size={14} /></button>
              </li>
            ))}
            {picked.length < 2 && <li className="self-center text-xs text-zinc-600 dark:text-zinc-400">{t.pick}</li>}
          </ul>
          <span className="hidden text-xs text-zinc-600 dark:text-zinc-400 sm:inline">{picked.length}/{MAX_COMPARE} {t.selected}</span>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto"><span className="mr-auto text-xs text-zinc-600 dark:text-zinc-400 sm:hidden">{picked.length}/{MAX_COMPARE} {t.selected}</span><button onClick={() => setPicked([])} className="glass glass-press rounded-full px-3.5 py-2 text-sm">{t.clear}</button>
          <button onClick={() => setCompareOpen(true)} disabled={picked.length < 2}
            className="glass-active glass-press rounded-full px-4 py-1.5 text-sm text-white disabled:opacity-50">
            {t.compareNow} ({picked.length})
          </button></div>
        </aside>
      )}
    </div>
  );
}
