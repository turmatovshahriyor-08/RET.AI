import type { SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True when the site has Supabase settings. The library itself is loaded later, off the critical path. */
export const supabaseConfigured = Boolean(url && key);

let client: Promise<SupabaseClient | null> | null = null;

/** Loads the Supabase library on first use (about 190 KB that the first screen does not need). */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured) return Promise.resolve(null);
  client ??= import('@supabase/supabase-js')
    .then(({ createClient }) => createClient(url as string, key as string))
    .catch(() => null);
  return client;
}

/** Same, but waits until the browser is idle, so background setup never competes with scrolling or the first paint. */
export function getSupabaseIdle(): Promise<SupabaseClient | null> {
  return new Promise((resolve) => {
    const run = () => resolve(getSupabase());
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 300);
  });
}

/** Existing session's user id; with create=true, signs in anonymously when there is none. */
export async function currentUserId(create: boolean): Promise<string | null> {
  const sb = await getSupabase();
  if (!sb) return null;
  try {
    const { data } = await sb.auth.getSession();
    if (data.session) return data.session.user.id;
    if (!create) return null;
    const res = await sb.auth.signInAnonymously();
    return res.data.user?.id ?? null;
  } catch {
    return null;
  }
}
