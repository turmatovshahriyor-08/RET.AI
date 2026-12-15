import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabase, getSupabaseIdle, currentUserId, supabaseConfigured } from './supabase';

export interface Review {
  id: string;
  tool: string;
  rating: number;
  name: string;
  text: string;
  date: string;
  mine: boolean;
}

/** A review as kept in state: ownership is worked out from the current user, so it follows sign-in/sign-out. */
interface Stored { id: string; tool: string; rating: number; name: string; text: string; date: string; userId?: string; local?: boolean }
interface Row { id: string; tool: string; user_id: string; rating: number; name: string; text: string; created_at: string }

const KEY = 'retint-reviews-v1';
const COLUMNS = 'id, tool, user_id, rating, name, text, created_at';
const LOAD_TIMEOUT_MS = 5000;

function valid(r: unknown): r is Review {
  const x = r as Review;
  return !!x && typeof x.id === 'string' && typeof x.tool === 'string' &&
    typeof x.rating === 'number' && x.rating >= 1 && x.rating <= 5 &&
    typeof x.name === 'string' && typeof x.text === 'string' && typeof x.date === 'string';
}

function loadLocal(): Stored[] {
  try {
    const raw = localStorage.getItem(KEY);
    const d = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(d)) return [];
    return d.filter(valid).map((r) => ({ id: r.id, tool: r.tool, rating: r.rating, name: r.name, text: r.text, date: r.date, local: true }));
  } catch {
    return [];
  }
}

// Only reviews written in this browser are kept locally (stored with mine: true for compatibility)
function persist(list: Stored[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.filter((r) => r.local).map((r) => ({ ...r, mine: true }))));
  } catch { /* storage unavailable */ }
}

const fromRow = (r: Row): Stored => ({ id: r.id, tool: r.tool, rating: r.rating, name: r.name, text: r.text, date: r.created_at, userId: r.user_id });

/**
 * Shared reviews come from Supabase when it is configured and reachable.
 * Otherwise reviews live only in this browser.
 */
export function useReviews() {
  const [stored, setStored] = useState<Stored[]>(loadLocal);
  const [uid, setUid] = useState<string | null>(null);
  const [remote, setRemote] = useState(false);
  const [loading, setLoading] = useState(supabaseConfigured);

  // Follow the signed-in user so "your review" is right after sign-in and sign-out
  useEffect(() => {
    if (!supabaseConfigured) return;
    let alive = true;
    let unsubscribe: (() => void) | undefined;
    getSupabaseIdle().then((sb) => {
      if (!sb || !alive) return;
      sb.auth.getSession().then(({ data }) => { if (alive) setUid(data.session?.user.id ?? null); });
      const { data: { subscription } } = sb.auth.onAuthStateChange((_event, session) => setUid(session?.user.id ?? null));
      unsubscribe = () => subscription.unsubscribe();
    });
    return () => { alive = false; unsubscribe?.(); };
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) return;
    let alive = true;
    let gaveUp = false;
    let timer: number | undefined;
    (async () => {
      try {
        const supabase = await getSupabaseIdle();
        if (!supabase || !alive) return;
        // A slow or unreachable server must not keep people waiting: after a few seconds, work in this browser
        timer = window.setTimeout(() => { gaveUp = true; if (alive) setLoading(false); }, LOAD_TIMEOUT_MS);
        const { data, error } = await supabase.from('reviews').select(COLUMNS)
          .order('created_at', { ascending: false }).limit(1000);
        if (error || !data || !alive || gaveUp) return;
        setStored(data.map((r) => fromRow(r as Row)));
        setRemote(true);
      } catch { /* stay in local mode */ }
      finally {
        window.clearTimeout(timer);
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; window.clearTimeout(timer); };
  }, []);

  const reviews = useMemo<Review[]>(() => stored.map((r) => ({
    id: r.id, tool: r.tool, rating: r.rating, name: r.name, text: r.text, date: r.date,
    mine: !!r.local || (!!uid && r.userId === uid),
  })), [stored, uid]);

  const isMine = (r: Stored, tool: string, owner: string | null) => r.tool === tool && (!!r.local || (!!owner && r.userId === owner));

  const save = useCallback(async (tool: string, rating: number, nameIn: string, textIn: string): Promise<boolean> => {
    const name = nameIn.trim().slice(0, 40);
    const text = textIn.trim().slice(0, 500);
    if (remote) {
      try {
        const supabase = await getSupabase();
        const owner = await currentUserId(true);
        if (!supabase || !owner) return false;
        const { data, error } = await supabase.from('reviews')
          .upsert({ tool, user_id: owner, rating, name, text }, { onConflict: 'tool,user_id' })
          .select(COLUMNS).single();
        if (error || !data) return false;
        setUid(owner);
        setStored((prev) => [fromRow(data as Row), ...prev.filter((r) => !isMine(r, tool, owner))]);
        return true;
      } catch { return false; }
    }
    setStored((prev) => {
      const next: Stored[] = [
        { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tool, rating, name, text, date: new Date().toISOString(), local: true },
        ...prev.filter((r) => !isMine(r, tool, null)),
      ];
      persist(next);
      return next;
    });
    return true;
  }, [remote]);

  const remove = useCallback(async (tool: string): Promise<boolean> => {
    let owner: string | null = null;
    if (remote) {
      try {
        const supabase = await getSupabase();
        owner = await currentUserId(false);
        if (!supabase || !owner) return false;
        const { error } = await supabase.from('reviews').delete().eq('tool', tool).eq('user_id', owner);
        if (error) return false;
      } catch { return false; }
    }
    setStored((prev) => {
      const next = prev.filter((r) => !isMine(r, tool, owner));
      persist(next);
      return next;
    });
    return true;
  }, [remote]);

  const stats = useCallback((tool: string) => {
    const list = stored.filter((r) => r.tool === tool);
    const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
    return { avg, count: list.length };
  }, [stored]);

  return { reviews, save, remove, stats, shared: remote, loading };
}
