import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { fmtUsd, type Tool } from './data';
import { Stars } from './Reviews';
import { ToolLogo } from './ToolLogo';

const INTERVAL = 5200; // a little more breathing room between slides
const LEAVE_MS = 1300;
const NEAR_PX = 110; // rotation stops when the pointer gets this close to the card

function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduce, setReduce] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const onChange = () => setReduce(m.matches);
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);
  return reduce;
}

type Stats = (name: string) => { avg: number; count: number };

interface Props {
  tools: Tool[];
  t: Record<string, string>;
  describe: (tool: Tool) => string;
  stats: Stats;
  onOpen: (name: string) => void;
}

interface SlideProps { tool: Tool; index: number; t: Record<string, string>; describe: (tool: Tool) => string; stats: Stats; leaving?: boolean; onOpen: (name: string) => void }

function Slide({ tool, index, t, describe, stats, leaving, onOpen }: SlideProps) {
  const hue = (index * 47 + 260) % 360;
  const s = stats(tool.name);
  return (
    <button type="button" onClick={() => onOpen(tool.name)} aria-label={`${t.rate}: ${tool.name}`}
      aria-hidden={leaving || undefined} tabIndex={leaving ? -1 : undefined}
      className={`spot-slide flex w-full items-start gap-4 text-left ${leaving ? 'spot-out' : 'spot-in'}`}>
      <ToolLogo tool={tool} hue={hue} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="rounded-full bg-amber-400/30 px-2 py-0.5 text-xs font-bold text-amber-900 dark:text-amber-200">#{tool.topRank}</span>
          <span className="truncate text-lg font-semibold">{tool.name}</span>
          <span className="text-xs text-zinc-600 dark:text-zinc-400">{t[tool.category]}</span>
        </span>
        <span className="mt-1 flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
          <Stars value={s.avg} size={14} />
          <span>{s.count ? `${s.avg.toFixed(1)} (${s.count})` : t.noRatings}</span>
        </span>
        <span className="mt-1.5 line-clamp-2 block text-sm text-zinc-700 dark:text-zinc-300">{describe(tool)}</span>
        <span className="mt-2 flex flex-wrap items-center gap-1.5">
          {tool.plans ? tool.plans.map((pl) => (
            <span key={pl.name} className="rounded-full bg-white/60 px-2.5 py-1 text-xs text-zinc-800 dark:bg-white/10 dark:text-zinc-100">
              {pl.name} <b className="font-semibold">${fmtUsd(pl.usd)}</b>
            </span>
          )) : (
            <span className="rounded-full bg-white/60 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:bg-white/10 dark:text-zinc-100">
              {tool.priceUSD ? `${t.from} $${fmtUsd(tool.priceUSD)}${t.perMonth} (${t.priceApprox})` : t[tool.pricing]}
            </span>
          )}
        </span>
        {tool.plans && <span className="mt-1 block text-[11px] text-zinc-600 dark:text-zinc-400">{t.priceChecked}</span>}
      </span>
    </button>
  );
}

/** Top AI tools that slowly rotate in a glass card. Stops when the pointer is on or near the card, and has a pause button. */
export function TopSpotlight({ tools, t, describe, stats, onOpen }: Props) {
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [hold, setHold] = useState(false); // pointer on the card, or keyboard focus inside it
  const [near, setNear] = useState(false); // pointer close to the card
  const [userPaused, setUserPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(true); // off-screen or background tabs never run the timer
  const [tabHidden, setTabHidden] = useState(() => document.hidden);
  const indexRef = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const count = tools.length;

  const go = useCallback((next: number) => {
    if (next === indexRef.current) return;
    setPrev(indexRef.current);
    indexRef.current = next;
    setIndex(next);
  }, []);

  // forget the outgoing slide once its exit animation is over
  useEffect(() => {
    if (prev === null) return;
    const id = window.setTimeout(() => setPrev(null), LEAVE_MS);
    return () => window.clearTimeout(id);
  }, [prev]);

  // proximity: stop before the pointer even reaches the card, so it never swaps just as you go to click
  useEffect(() => {
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const { clientX: x, clientY: y } = e;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = sectionRef.current?.getBoundingClientRect();
        if (!r) return;
        setNear(x >= r.left - NEAR_PX && x <= r.right + NEAR_PX && y >= r.top - NEAR_PX && y <= r.bottom + NEAR_PX);
      });
    };
    const onLeaveWindow = () => setNear(false);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    const el = sectionRef.current;
    let observer: IntersectionObserver | undefined;
    if (el && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
      observer.observe(el);
    }
    return () => { document.removeEventListener('visibilitychange', onVisibility); observer?.disconnect(); };
  }, []);

  const stopped = reduce || userPaused || hold || near || !onScreen || tabHidden;
  useEffect(() => {
    if (stopped || count < 2) return;
    const id = window.setTimeout(() => go((indexRef.current + 1) % count), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, stopped, count, go]);

  if (!count) return null;
  const current = tools[index];
  const leaving = !reduce && prev !== null ? tools[prev] : null;
  const paused = userPaused || reduce;

  return (
    <section ref={sectionRef} aria-roledescription="carousel" aria-label={t.spotlight}
      className="glass glass-strong spotlight-glass mt-6 w-full max-w-2xl rounded-3xl p-4 sm:mt-8 sm:p-5"
      onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="spot-stage grid overflow-hidden" aria-live="off">
        {leaving && <Slide key={`out-${prev}`} tool={leaving} index={prev!} t={t} describe={describe} stats={stats} onOpen={onOpen} leaving />}
        <Slide key={`in-${index}`} tool={current} index={index} t={t} describe={describe} stats={stats} onOpen={onOpen} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center" role="group" aria-label={t.spotlight}>
          {tools.map((x, i) => (
            <button key={x.name} type="button" onClick={() => go(i)} aria-label={x.name} aria-current={i === index}
              className="grid h-6 place-items-center px-0.5">
              <span className={`block h-1.5 rounded-full transition-all duration-700 ${i === index ? 'w-6 bg-accent-600' : 'w-1.5 bg-black/20 dark:bg-white/30'}`} />
            </button>
          ))}
        </div>
        {!reduce && (
          <button type="button" onClick={() => setUserPaused((v) => !v)} aria-pressed={paused}
            aria-label={paused ? t.playRotation : t.pauseRotation}
            className="glass glass-press grid h-8 w-8 place-items-center rounded-full">
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </div>
    </section>
  );
}
