import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Star, X } from 'lucide-react';
import type { Review } from './useReviews';

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="text-zinc-400/70" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} className="fill-amber-400 text-amber-400" style={{ minWidth: size }} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

function StarInput({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const [hover, setHover] = useState(0);
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(Math.min(5, value + 1)); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(Math.max(1, value - 1)); }
  };
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1" onMouseLeave={() => setHover(0)} onKeyDown={key}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} / 5`}
          onClick={() => onChange(n)} onMouseEnter={() => setHover(n)} className="glass-press p-1">
          <Star size={30} className={n <= (hover || value) ? 'fill-amber-400 text-amber-400' : 'text-zinc-400'} />
        </button>
      ))}
    </div>
  );
}

interface Props {
  tool: string;
  reviews: Review[];
  t: Record<string, string>;
  locale: string;
  shared: boolean;
  loading: boolean;
  onSave: (rating: number, name: string, text: string) => Promise<boolean>;
  onRemove: () => Promise<boolean>;
  onClose: () => void;
}

export function ReviewsDialog({ tool, reviews, t, locale, shared, loading, onSave, onRemove, onClose }: Props) {
  const mine = reviews.find((r) => r.mine);
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [name, setName] = useState(mine?.name ?? '');
  const [text, setText] = useState(mine?.text ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  // The dialog can open before shared reviews finish loading. Sync the user's existing review when it arrives.
  useEffect(() => {
    if (!mine) return;
    setRating(mine.rating);
    setName(mine.name);
    setText(mine.text);
  }, [mine?.id, mine?.rating, mine?.name, mine?.text]);

  useEffect(() => {
    closeRef.current?.focus();
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const field = 'glass w-full rounded-2xl px-4 py-2.5 placeholder:text-zinc-500 dark:placeholder:text-zinc-400';

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={`${t.reviews}: ${tool}`}
        className="glass glass-strong max-h-[88vh] max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{tool}</h2>
            <div className="mt-1 flex items-center gap-2 text-sm">
              <Stars value={avg} size={18} />
              <span>{reviews.length ? `${avg.toFixed(1)} (${reviews.length})` : t.noRatings}</span>
            </div>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label={t.close} className="glass glass-press rounded-full p-2">
            <X size={18} />
          </button>
        </div>

        <form className="mt-5 space-y-3" onSubmit={async (e) => { e.preventDefault(); if (!rating || loading || saving) return; setSaving(true); const ok = await onSave(rating, name, text); setSaving(false); setError(ok ? "" : t.saveFailed); }}>
          <p className="text-sm font-medium">{t.yourRating}</p>
          <StarInput value={rating} onChange={setRating} label={t.yourRating} />
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder={t.name} className={field} aria-label={t.name} />
          <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3} placeholder={t.comment} className={field} aria-label={t.comment} />
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={!rating || loading || saving} className="glass-active glass-press rounded-full px-5 py-2 text-sm text-white disabled:opacity-50">
              {mine ? t.update : t.submit}
            </button>
            {mine && <button type="button" onClick={async () => { setSaving(true); const ok = await onRemove(); setSaving(false); if (!ok) { setError(t.deleteFailed); return; } setError(""); setRating(0); setName(""); setText(""); }} disabled={loading || saving} className="glass glass-press rounded-full px-4 py-2 text-sm disabled:opacity-50">{t.remove}</button>}
            {loading && <span className="text-xs text-zinc-600 dark:text-zinc-400">{t.loadingReviews}</span>}{!rating && <span className="text-xs text-zinc-600 dark:text-zinc-400">{t.pickStars}</span>}{error && <span role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</span>}
          </div>
        </form>

        <h3 className="mt-6 text-sm font-semibold">{t.reviews}</h3>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">{t.noReviews}</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="glass rounded-2xl p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{r.name || t.anonymous}{r.mine ? ` (${t.you})` : ''}</span>
                  <Stars value={r.rating} size={14} />
                </div>
                {r.text && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-800 dark:text-zinc-200">{r.text}</p>}
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{new Date(r.date).toLocaleDateString(locale)}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">{shared ? t.sharedNote : t.localNote}</p>
      </div>
    </div>
  );
}
