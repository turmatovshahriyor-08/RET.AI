import { useEffect, useState } from 'react';
import { Check, Link2, Minus, X, ExternalLink } from 'lucide-react';
import { fmtUsd, type Tool } from './data';
import { Stars } from './Reviews';

const priceRank = { free: 0, freemium: 1, paid: 2 } as const;

interface Props {
  items: Tool[];
  stats: (name: string) => { avg: number; count: number };
  description: (tool: Tool) => string;
  t: Record<string, string>;
  escEnabled: boolean;
  shareUrl: () => string;
  priceText: (x: Tool) => string;
  onRemove: (name: string) => void;
  onReviews: (name: string) => void;
  onClose: () => void;
}

export function CompareDialog({ items, stats, t, description, escEnabled, shareUrl, priceText, onRemove, onReviews, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!escEnabled) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [escEnabled, onClose]);

  // Highlights only mean something when the tools actually differ
  const ranks = items.map((x) => priceRank[x.pricing]);
  const bestRank = Math.min(...ranks);
  const showBestPrice = new Set(ranks).size > 1;
  const rated = items.filter((x) => stats(x.name).count > 0);
  const topAvg = rated.length >= 2 ? Math.max(...rated.map((x) => stats(x.name).avg)) : null;
  const showTop = topAvg !== null && new Set(rated.map((x) => stats(x.name).avg)).size > 1;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  const th = 'sticky left-0 z-10 w-28 min-w-[7rem] bg-white/80 p-3 text-left text-sm font-normal text-zinc-600 backdrop-blur dark:bg-zinc-900/80 dark:text-zinc-400';
  const td = 'min-w-[11rem] p-3 align-top text-sm';
  const row = 'border-t border-white/40 dark:border-white/10';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={t.compare}
        className="glass glass-strong flex max-h-[92vh] max-h-[92dvh] w-full max-w-4xl flex-col rounded-2xl p-3 sm:rounded-3xl sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{t.compare}</h2>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button onClick={copy} className="glass glass-press inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm">
              {copied ? <Check size={14} /> : <Link2 size={14} />}{copied ? t.copied : t.copyLink}
            </button>
            <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl())}&text=${encodeURIComponent(items.map((x) => x.name).join(' vs '))}`}
              target="_blank" rel="noopener noreferrer" className="glass glass-press rounded-full px-3.5 py-1.5 text-sm">{t.shareTg}</a>
            <button onClick={onClose} aria-label={t.close} className="glass glass-press rounded-full p-2"><X size={18} /></button>
          </div>
        </div>

        <div className="mt-4 overflow-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <td className="sticky left-0 z-10 bg-white/80 backdrop-blur dark:bg-zinc-900/80" />
                {items.map((x) => (
                  <th key={x.name} scope="col" className={`${td} text-left`}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-base font-semibold">{x.name}</span>
                      <button onClick={() => onRemove(x.name)} aria-label={`${t.removeFromCompare}: ${x.name}`} className="glass-press rounded-full p-1 text-zinc-600 dark:text-zinc-400"><X size={16} /></button>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1 font-normal">
                      {showTop && stats(x.name).count > 0 && stats(x.name).avg === topAvg &&
                        <span className="rounded-full bg-amber-400/30 px-2 py-0.5 text-xs text-amber-900 dark:text-amber-200">{t.topRated}</span>}
                      {showBestPrice && priceRank[x.pricing] === bestRank &&
                        <span className="rounded-full bg-emerald-400/30 px-2 py-0.5 text-xs text-emerald-900 dark:text-emerald-200">{t.bestPrice}</span>}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className={row}><th scope="row" className={th}>{t.whatItDoes}</th>{items.map((x) => <td key={x.name} className={td}>{description(x)}</td>)}</tr>
              <tr className={row}><th scope="row" className={th}>{t.category}</th>{items.map((x) => <td key={x.name} className={td}>{t[x.category]}</td>)}</tr>
              <tr className={row}><th scope="row" className={th}>{t.pricing}</th>{items.map((x) => <td key={x.name} className={td}>{t[x.pricing]}</td>)}</tr>
              <tr className={row}><th scope="row" className={th}>{t.plans}</th>{items.map((x) => (
                <td key={x.name} className={td}>
                  {x.plans ? (
                    <div>
                      <ul className="space-y-0.5">{x.plans.map((pl) => <li key={pl.name}>{pl.name}: <b className="font-semibold">${fmtUsd(pl.usd)}</b></li>)}</ul>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{priceText(x)}</p>
                    </div>
                  ) : x.priceUSD ? `${priceText(x)} (${t.priceApprox})` : t.none}
                </td>
              ))}</tr>
              <tr className={row}><th scope="row" className={th}>{t.rating}</th>
                {items.map((x) => {
                  const s = stats(x.name);
                  return (
                    <td key={x.name} className={td}>
                      {s.count ? (
                        <div className="flex flex-col gap-1"><Stars value={s.avg} /><span>{s.avg.toFixed(1)} · {s.count} {t.reviewsCount}</span></div>
                      ) : <span className="text-zinc-600 dark:text-zinc-400">{t.noRatings}</span>}
                    </td>
                  );
                })}
              </tr>
              <tr className={row}><th scope="row" className={th}>{t.openSource}</th>
                {items.map((x) => (
                  <td key={x.name} className={td}>
                    {x.openSource
                      ? <span className="inline-flex items-center gap-1"><Check size={16} className="text-emerald-600 dark:text-emerald-400" />{t.yes}</span>
                      : <span className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400"><Minus size={16} />{t.no}</span>}
                  </td>
                ))}
              </tr>
              <tr className={row}><th scope="row" className={th} />
                {items.map((x) => (
                  <td key={x.name} className={td}>
                    <div className="flex flex-wrap gap-2">
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="glass glass-press inline-flex items-center gap-1 rounded-full px-3 py-1.5">{t.visit} <ExternalLink size={14} /></a>
                      <button onClick={() => onReviews(x.name)} className="glass glass-press rounded-full px-3 py-1.5">{t.reviews}</button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
