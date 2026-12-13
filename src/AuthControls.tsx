import { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { supabase } from './supabase';

interface Props {
  t: Record<string, string>;
}

export function AuthControls({ t }: Props) {
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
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
      {email ? (
        <div className="flex items-center gap-2">
          <span className="hidden max-w-36 truncate text-xs text-zinc-600 dark:text-zinc-300 sm:inline" title={email}>{email}</span>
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
