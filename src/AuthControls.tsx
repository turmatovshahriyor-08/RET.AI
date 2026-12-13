import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogIn, LogOut, Moon, Sun, UserRound, Languages, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(toProfile(data.session?.user));
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toProfile(session?.user));
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [menuOpen]);

  const signIn = async () => {
    if (!supabase || busy) return;
    setBusy(true);
    setError('');
    try {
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
    if (!supabase || busy) return;
    setBusy(true);
    setError('');
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) setError(signOutError.message);
    } catch {
      setError(t.authError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-haspopup="menu" aria-expanded={menuOpen}
        aria-label={t.profileMenu} title={user?.name ?? t.profileMenu}
        className="glass glass-press inline-flex items-center gap-2 rounded-full p-1.5 pr-3">
        {user ? <Avatar profile={user} /> : <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-600 text-white"><UserRound size={17} /></span>}
        <ChevronDown size={15} className={menuOpen ? "rotate-180 transition-transform" : "transition-transform"} />
      </button>
      {menuOpen && (
        <div role="menu" aria-label={t.profileMenu} className="glass glass-strong absolute right-0 top-full z-50 mt-3 w-[min(19rem,calc(100vw-2rem))] overflow-hidden rounded-3xl p-3 text-left shadow-2xl">
          <div className="flex items-center gap-3 px-2 py-2">
            {user ? <Avatar profile={user} /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-600 text-white"><UserRound size={19} /></span>}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{user?.name ?? t.guest}</p>
              <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">{user?.email ?? t.notSignedIn}</p>
            </div>
            <button type="button" onClick={() => setMenuOpen(false)} aria-label={t.close} className="rounded-full p-1.5 hover:bg-black/5 dark:hover:bg-white/10"><X size={16} /></button>
          </div>
          <div className="my-2 border-t border-black/10 dark:border-white/10" />
          <div className="px-2 py-2">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500"><Languages size={14} />{t.language}</p>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/5">
              {(["uz", "en", "ru"] as const).map((code) => (
                <button key={code} type="button" onClick={() => onLangChange(code)} aria-pressed={lang === code}
                  className={lang === code ? "glass-active rounded-xl px-2 py-2 text-xs font-semibold uppercase text-white" : "rounded-xl px-2 py-2 text-xs font-semibold uppercase text-zinc-700 hover:bg-white/60 dark:text-zinc-200 dark:hover:bg-white/10"}>
                  {code === "uz" ? "O‘zbek" : code === "en" ? "English" : "Русский"}
                </button>
              ))}
            </div>
          </div>
          <div className="px-2 py-2">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {dark ? <Moon size={14} /> : <Sun size={14} />}{t.appearance}
            </p>
            <div className="relative grid grid-cols-2 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/5" role="group" aria-label={t.appearance}>
              <span aria-hidden="true" className={`absolute bottom-1 top-1 w-[calc(50%-0.25rem)] rounded-xl glass-active shadow-sm transition-transform duration-300 ease-out ${dark ? 'translate-x-[calc(100%+0.25rem)]' : 'translate-x-0'}`} />
              <button type="button" onClick={() => { if (dark) onToggleTheme(); }} aria-pressed={!dark}
                className={`relative z-10 inline-flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition-colors duration-200 ${!dark ? 'text-white' : 'text-zinc-700 hover:bg-white/50 dark:text-zinc-200 dark:hover:bg-white/10'}`}>
                <Sun size={14} />{t.lightMode}
              </button>
              <button type="button" onClick={() => { if (!dark) onToggleTheme(); }} aria-pressed={dark}
                className={`relative z-10 inline-flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition-colors duration-200 ${dark ? 'text-white' : 'text-zinc-700 hover:bg-white/50 dark:text-zinc-200 dark:hover:bg-white/10'}`}>
                <Moon size={14} />{t.darkMode}
              </button>
            </div>
          </div>
          <div className="my-2 border-t border-black/10 dark:border-white/10" />
          {user ? (
            <button type="button" role="menuitem" onClick={signOut} disabled={busy} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-red-600 hover:bg-red-500/10 disabled:opacity-50">
              <LogOut size={17} /><span>{busy ? t.loginBusy : t.logout}</span>
            </button>
          ) : (
            <button type="button" role="menuitem" onClick={signIn} disabled={!supabase || busy} title={!supabase ? t.loginUnavailable : t.loginGoogle} className="glass-active flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
              <LogIn size={16} /><span>{busy ? t.loginBusy : t.loginGoogle}</span>
            </button>
          )}
          {error && <p role="alert" className="mt-2 break-words px-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}
