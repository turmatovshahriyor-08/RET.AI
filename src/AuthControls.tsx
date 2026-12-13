import { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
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
}

export function AuthControls({ t }: Props) {
  const [user, setUser] = useState<Profile | null>(null);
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
    <div className="flex flex-col items-end gap-1">
      {user ? (
        <div className="flex items-center gap-2">
          <Avatar key={user.avatar ?? 'none'} profile={user} />
          <button onClick={signOut} disabled={busy} aria-label={t.logout} className="glass glass-press inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs disabled:opacity-50">
            <LogOut size={14} /><span className="hidden sm:inline">{busy ? t.loginBusy : t.logout}</span>
          </button>
        </div>
      ) : (
        <button onClick={signIn} disabled={!supabase || busy}
          title={!supabase ? t.loginUnavailable : t.loginGoogle} aria-label={!supabase ? t.loginUnavailable : t.loginGoogle}
          className="glass glass-press inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50">
          <LogIn size={14} /><span className="hidden sm:inline">{busy ? t.loginBusy : t.loginGoogle}</span>
        </button>
      )}
      {error && <span role="alert" className="max-w-48 text-right text-[10px] text-red-600 dark:text-red-400">{error}</span>}
    </div>
  );
}
