import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase = url && key ? createClient(url, key) : null;

/** Existing session's user id; with create=true, signs in anonymously when there is none. */
export async function currentUserId(create: boolean): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session) return data.session.user.id;
    if (!create) return null;
    const res = await supabase.auth.signInAnonymously();
    return res.data.user?.id ?? null;
  } catch {
    return null;
  }
}
