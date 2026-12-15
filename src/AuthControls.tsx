import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, LogIn, LogOut, Moon, Sun, UserRound, Languages, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { getSupabase, getSupabaseIdle, supabaseConfigured } from './supabase';

interface Profile { email: string; name: string; avatar: string | null }

function toProfile(u: User | null | undefined): Profile | null {
  if (!u?.email) return null;
  const m = u.user_metadata ?? {};
  const raw = typeof m.avatar_url === 'string' ? m.avatar_url : typeof m.picture === 'string' ? m.picture : '';
  return {
    email: u.email,
    name: String(m.full_name ?? m.name ?? u.email),
    // Only load profile pictures over https
    avatar: raw.startsWith('https://') ? raw : null,
  };
}

/** Google profile picture, or the first letter of the name when there is none or it fails to load */
function Avatar({ profile }: { profile: Profile }) {
  const [failed, setFailed] = useState(false);
  const label = `${profile.name} (${profile.email})`;
  if (profile.avatar && !failed) {
    return (
      <img src={profile.avatar} alt={profile.name} title={label} width={32} height={32}
        referrerPolicy="no-referrer" onError={() => setFailed(true)}
        className="h-8 w-8 rounded-full object-cover ring-2 ring-white/60" />
    );
  }
  return (
    <span role="img" aria-label={label} title={label}
      className="grid h-8 w-8 place-items-center rounded-full bg-accent-600 text-sm font-semibold text-white ring-2 ring-white/60">
      {(profile.name || profile.email).trim().charAt(0).toUpperCase()}
    </span>
  );
}

interface Props {
  t: Record<string, string>;
  lang: 'en' | 'ru' | 'uz';
  onLangChange: (lang: 'en' | 'ru' | 'uz') => void;
  dark: boolean;
  onToggleTheme: () => void;
}

export function AuthControls({ t, lang, onLangChange, dark, onToggleTheme }: Props) {
  const [user, setUser] = useState<Profile | null>(null);
  // 'closing' keeps the menu mounted just long enough to play its exit animation
  const [menu, setMenu] = useState<'closed' | 'open' | 'closing'>('closed');
  const [anchor, setAnchor] = useState<{ top: number; right: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const menuOpen = menu === 'open';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabaseConfigured) return;
    let alive = true;
    let unsubscribe: (() => void) | undefined;
    // A returning Google sign-in must be picked up straight away; otherwise wait for an idle moment
    const returning = /access_token|[?&]code=/.test(window.location.hash + window.location.search);
    (returning ? getSupabase() : getSupabaseIdle()).then((sb) => {
      if (!sb || !alive) return;
      sb.auth.getSession().then(({ data }) => { if (alive) setUser(toProfile(data.session?.user)); });
      const { data: { subscription } } = sb.auth.onAuthStateChange((_event, session) => setUser(toProfile(session?.user)));
      unsubscribe = () => subscription.unsubscribe();
    });
    return () => { alive = false; unsubscribe?.(); };
  }, []);

  const measure = useCallback(() => {
    const r = buttonRef.current?.getBoundingClientRect();
    if (r) setAnchor({ top: r.bottom + 12, right: Math.max(8, window.innerWidth - r.right) });
  }, []);

  const closeMenu = useCallback(() => {
    setMenu((cur) => (cur === 'open' ? 'closing' : cur));
    window.clearTimeout(closeTimer.current);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeTimer.current = window.setTimeout(() => setMenu('closed'), reduce ? 0 : 200);
  }, []);

  const openMenu = () => {
    window.clearTimeout(closeTimer.current);
    measure();
    setMenu('open');
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!menuOpen) return;
    panelRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { closeMenu(); buttonRef.current?.focus(); } };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', measure);
    return () => { document.removeEventListener('keydown', onKeyDown); window.removeEventListener('resize', measure); };
  }, [menuOpen, closeMenu, measure]);

  const signIn = async () => {
    if (!supabaseConfigured || busy) return;
    setBusy(true);
    setError('');
    try {
      const supabase = await getSupabase();
      if (!supabase) throw new Error('unavailable');
      const { data: { session } } = await supabase.auth.getSession();
      const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`;
      // Link Google to an existing anonymous session so its saved reviews remain owned by the same account.
      const result = session?.user.is_anonymous
        ? await supabase.auth.linkIdentity({ provider: 'google', options: { redirectTo } })
        : await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
      if (result.error) setError(result.error.message);
    } catch {
      setError(t.authError);
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    if (!supabaseConfigured || busy) return;
    setBusy(true);
    setError('');
    try {
      const supabase = await getSupabase();
      if (!supabase) throw new Error('unavailable');
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) setError(signOutError.message);
    } catch {
      setError(t.authError);
    } finally {
      setBusy(false);
    }
  };

  const seg = 'min-h-11 rounded-xl px-2 text-sm font-semibold';

  return (
    <div className="relative">
      <button ref={buttonRef} type="button" onClick={() => (menuOpen ? closeMenu() : openMenu())} aria-haspopup="menu" aria-expanded={menuOpen}
        aria-label={t.profileMenu} title={user?.name ?? t.profileMenu}
        className="glass glass-press inline-flex min-h-11 items-center gap-2 rounded-full p-1.5 pr-3">
        {user ? <Avatar profile={user} /> : <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-600 text-white"><UserRound size={17} /></span>}
        <ChevronDown size={15} className={menuOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
      </button>

      {/* Rendered in <body>: the glass header would otherwise trap position:fixed inside itself */}
      {menu !== 'closed' && createPortal(
        <>
          <div aria-hidden="true" onClick={closeMenu}
            className={`liquid-scrim fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none ${menu === 'closing' ? 'is-closing' : ''}`} />
          <div ref={panelRef} role="menu" tabIndex={-1} aria-label={t.profileMenu}
            style={anchor ? ({ '--menu-top': `${anchor.top}px`, '--menu-right': `${anchor.right}px` } as CSSProperties) : undefined}
            className={`liquid-pop glass glass-strong fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[51] max-h-[min(34rem,calc(100dvh-1.5rem))] overflow-y-auto overflow-x-hidden overscroll-contain rounded-3xl p-3 text-left shadow-2xl outline-none sm:inset-x-auto sm:bottom-auto sm:w-80 sm:[right:var(--menu-right)] sm:[top:var(--menu-top)] ${menu === 'closing' ? 'is-closing' : ''}`}>
            <div className="flex items-center gap-3 px-2 py-2">
              {user ? <Avatar profile={user} /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-600 text-white"><UserRound size={19} /></span>}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{user?.name ?? t.guest}</p>
                <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">{user?.email ?? t.notSignedIn}</p>
              </div>
              <button type="button" onClick={closeMenu} aria-label={t.close} className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"><X size={18} /></button>
            </div>
            <div className="my-2 border-t border-black/10 dark:border-white/10" />
            <div className="px-2 py-2">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400"><Languages size={14} />{t.language}</p>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/5">
                {(['uz', 'en', 'ru'] as const).map((code) => (
                  <button key={code} type="button" onClick={() => onLangChange(code)} aria-pressed={lang === code}
                    className={`${seg} ${lang === code ? 'glass-active text-white' : 'text-zinc-700 hover:bg-white/60 dark:text-zinc-200 dark:hover:bg-white/10'}`}>
                    {code === 'uz' ? 'O‘zbek' : code === 'en' ? 'English' : 'Русский'}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-2 py-2">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                {dark ? <Moon size={14} /> : <Sun size={14} />}{t.appearance}
              </p>
              <div className="relative grid grid-cols-2 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/5" role="group" aria-label={t.appearance}>
                <span aria-hidden="true" className={`absolute bottom-1 top-1 w-[calc(50%-0.25rem)] rounded-xl glass-active shadow-sm transition-transform duration-300 ease-out ${dark ? 'translate-x-[calc(100%+0.25rem)]' : 'translate-x-0'}`} />
                <button type="button" onClick={() => { if (dark) onToggleTheme(); }} aria-pressed={!dark}
                  className={`${seg} relative z-10 inline-flex items-center justify-center gap-2 transition-colors duration-200 ${!dark ? 'text-white' : 'text-zinc-700 hover:bg-white/50 dark:text-zinc-200 dark:hover:bg-white/10'}`}>
                  <Sun size={15} />{t.lightMode}
                </button>
                <button type="button" onClick={() => { if (!dark) onToggleTheme(); }} aria-pressed={dark}
                  className={`${seg} relative z-10 inline-flex items-center justify-center gap-2 transition-colors duration-200 ${dark ? 'text-white' : 'text-zinc-700 hover:bg-white/50 dark:text-zinc-200 dark:hover:bg-white/10'}`}>
                  <Moon size={15} />{t.darkMode}
                </button>
              </div>
            </div>
            <div className="my-2 border-t border-black/10 dark:border-white/10" />
            {user ? (
              <button type="button" role="menuitem" onClick={signOut} disabled={busy} className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-sm text-red-600 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400">
                <LogOut size={17} /><span>{busy ? t.loginBusy : t.logout}</span>
              </button>
            ) : (
              <button type="button" role="menuitem" onClick={signIn} disabled={!supabaseConfigured || busy} title={!supabaseConfigured ? t.loginUnavailable : t.loginGoogle} className="glass-active glass-press flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
                <LogIn size={16} /><span>{busy ? t.loginBusy : t.loginGoogle}</span>
              </button>
            )}
            {error && <p role="alert" className="mt-2 break-words px-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
          </div>
        </>,
        document.body,
      )}
    </div>
  );
}
