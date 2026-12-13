import { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import type { Category, Tool } from './data';
import { Stars } from './Reviews';

const cats: Category[] = ['chat', 'image', 'coding', 'video', 'audio', 'productivity', 'writing', 'research', 'design', 'marketing', 'education', 'automation', 'data', 'translation', 'cybersecurity', 'presentation', '3d', 'business'];

interface Props {
  tools: Tool[];
  stats: (name: string) => { avg: number; count: number };
  description: (tool: Tool) => string;
  t: Record<string, string>;
  picked: string[];
  onToggle: (name: string) => void;
  onClose: () => void;
}

export function Wizard({ tools, stats, t, description, picked, onToggle, onClose }: Props) {
  const [goal, setGoal] = useState<Category | null>(null);
  const [freeOnly, setFreeOnly] = useState<boolean | null>(null);
  const [needUz, setNeedUz] = useState<boolean | null>(null);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const results = useMemo(() => {
    if (!goal || freeOnly === null || needUz === null) return null;
    return tools
      .filter((x) => x.category === goal && (!freeOnly || x.pricing !== 'paid') && (!needUz || x.uz))
      .sort((a, b) => stats(b.name).avg - stats(a.name).avg || a.name.localeCompare(b.name))
      .slice(0, 3);
  }, [tools, goal, freeOnly, needUz, stats]);

  const chip = (on: boolean) => `glass-press rounded-full px-4 py-1.5 text-sm ${on ? 'glass-active text-white' : 'glass'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={t.findMine}
        className="glass glass-strong max-h-[88vh] max-h-[88dvh] w-full max-w-lg space-y-5 overflow-y-auto rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{t.findMine}</h2>
          <button onClick={onClose} aria-label={t.close} className="glass glass-press rounded-full p-2"><X size={18} /></button>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t.wizGoal}</legend>
          <div className="flex flex-wrap gap-2">{cats.map((c) => <button key={c} onClick={() => setGoal(c)} aria-pressed={goal === c} className={chip(goal === c)}>{t[c]}</button>)}</div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t.wizBudget}</legend>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setFreeOnly(true)} aria-pressed={freeOnly === true} className={chip(freeOnly === true)}>{t.wizFree}</button>
            <button onClick={() => setFreeOnly(false)} aria-pressed={freeOnly === false} className={chip(freeOnly === false)}>{t.wizPaid}</button>
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t.wizUz}</legend>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setNeedUz(true)} aria-pressed={needUz === true} className={chip(needUz === true)}>{t.wizYes}</button>
            <button onClick={() => setNeedUz(false)} aria-pressed={needUz === false} className={chip(needUz === false)}>{t.wizNo}</button>
          </div>
        </fieldset>

        {results && (
          <section aria-live="polite">
            <h3 className="mb-2 text-sm font-semibold">{t.wizResults}</h3>
            {results.length === 0 ? <p className="text-sm">{t.wizNone}</p> : (
              <ul className="space-y-3">
                {results.map((x) => (
                  <li key={x.name} className="glass rounded-2xl p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{x.name}</span>
                      {stats(x.name).count > 0 && <Stars value={stats(x.name).avg} size={14} />}
                    </div>
                    <p className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">{description(x)}</p>
                    <div className="mt-2 flex gap-2 text-sm">
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="glass glass-press inline-flex items-center gap-1 rounded-full px-3 py-1">{t.visit} <ExternalLink size={13} /></a>
                      <button onClick={() => onToggle(x.name)} aria-pressed={picked.includes(x.name)} className={`glass-press inline-flex items-center gap-1 rounded-full px-3 py-1 ${picked.includes(x.name) ? 'glass-active text-white' : 'glass'}`}>
                        {picked.includes(x.name) && <Check size={13} />}{t.compare}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <button onClick={() => { setGoal(null); setFreeOnly(null); setNeedUz(null); }} className="glass glass-press mt-3 rounded-full px-4 py-1.5 text-sm">{t.restart}</button>
          </section>
        )}
      </div>
    </div>
  );
}
