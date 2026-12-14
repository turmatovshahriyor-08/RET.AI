import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

interface Option<T extends string> { value: T; label: string }

interface Props<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}

/** Liquid-glass replacement for a native <select>: pops from its button, bottom sheet on phones. */
export function SortMenu<T extends string>({ label, value, options, onChange }: Props<T>) {
  const [menu, setMenu] = useState<'closed' | 'open' | 'closing'>('closed');
  const [place, setPlace] = useState<{ top: number; bottom: number; right: number; above: boolean } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const open = menu === 'open';
  const current = options.find((o) => o.value === value) ?? options[0];

  const measure = useCallback(() => {
    const r = buttonRef.current?.getBoundingClientRect();
    if (!r) return;
    const need = options.length * 48 + 24;
    // Desktop menus open upward when possible so the panel does not cover the first row of tool cards.
    const desktop = window.matchMedia('(min-width: 640px)').matches;
    const above = desktop ? r.top > need + 16 : window.innerHeight - r.bottom < need + 16 && r.top > need + 16;
    setPlace({ top: r.bottom + 10, bottom: window.innerHeight - r.top + 10, right: Math.max(8, window.innerWidth - r.right), above });
  }, [options.length]);

  const close = useCallback((refocus = false) => {
    setMenu((cur) => (cur === 'open' ? 'closing' : cur));
    window.clearTimeout(closeTimer.current);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeTimer.current = window.setTimeout(() => setMenu('closed'), reduce ? 0 : 200);
    if (refocus) buttonRef.current?.focus();
  }, []);

  const show = () => {
    window.clearTimeout(closeTimer.current);
    measure();
    setMenu('open');
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') close(true); };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', measure);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', measure); };
  }, [open, close, measure]);

  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(panelRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const move = (n: number) => { e.preventDefault(); items[(n + items.length) % items.length]?.focus(); };
    if (e.key === 'ArrowDown') move(i + 1);
    else if (e.key === 'ArrowUp') move(i - 1);
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(items.length - 1);
    else if (e.key === 'Tab') close();
  };

  return (
    <>
      <button ref={buttonRef} type="button" onClick={() => (open ? close() : show())}
        aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${current.label}`}
        className="glass glass-press inline-flex min-h-11 items-center gap-2 rounded-full pl-4 pr-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {current.label}
        <ChevronDown size={15} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      {menu !== 'closed' && createPortal(
        <>
          <div aria-hidden="true" onClick={() => close()}
            className={`liquid-scrim fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none ${menu === 'closing' ? 'is-closing' : ''}`} />
          <div ref={panelRef} role="listbox" aria-label={label} tabIndex={-1} onKeyDown={onPanelKey}
            data-above={place?.above ? 'true' : undefined}
            style={place ? ({ '--menu-top': place.above ? 'auto' : `${place.top}px`, '--menu-bottom': place.above ? `${place.bottom}px` : 'auto', '--menu-right': `${place.right}px` } as CSSProperties) : undefined}
            className={`liquid-pop glass glass-strong fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[51] space-y-1 overflow-hidden rounded-3xl p-2 text-left shadow-2xl outline-none sm:inset-x-auto sm:w-64 sm:[bottom:var(--menu-bottom)] sm:[right:var(--menu-right)] sm:[top:var(--menu-top)] ${menu === 'closing' ? 'is-closing' : ''}`}>
            {options.map((o) => {
              const selected = o.value === value;
              return (
                <button key={o.value} type="button" role="option" aria-selected={selected}
                  onClick={() => { onChange(o.value); close(true); }}
                  className={`glass-press flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-4 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent-400 ${selected ? 'glass-active font-semibold text-white' : 'text-zinc-800 hover:bg-white/60 dark:text-zinc-100 dark:hover:bg-white/10'}`}>
                  {o.label}
                  {selected && <Check size={16} />}
                </button>
              );
            })}
          </div>
        </>,
        document.body,
      )}
    </>
  );
}
