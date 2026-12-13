import { useCallback, useEffect, useState } from 'react';
import { supabase, currentUserId } from './supabase';

export interface Review {
  id: string;
  tool: string;
  rating: number;
  name: string;
  text: string;
  date: string;
  mine: boolean;
}

interface Row { id: string; tool: string; user_id: string; rating: number; name: string; text: string; created_at: string }

const KEY = 'retint-reviews-v1';

function valid(r: unknown): r is Review {
  const x = r as Review;
  return !!x && typeof x.id === 'string' && typeof x.tool === 'string' &&
    typeof x.rating === 'number' && x.rating >= 1 && x.rating <= 5 &&
    typeof x.name === 'string' && typeof x.text === 'string' && typeof x.date === 'string';
}

function loadLocal(): Review[] {
  try {
    const raw = localStorage.getItem(KEY);
    const d = raw ? JSON.parse(raw) : [];
    return Array.isArray(d) ? d.filter(valid) : [];
  } catch {
    return [];
  }
}

// Only the person's own reviews are kept locally
function persist(list: Review[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list.filter((r) => r.mine))); } catch { /* storage unavailable */ }
}

const toReview = (r: Row, uid: string | null): Review => ({
  id: r.id, tool: r.tool, rating: r.rating, name: r.name, text: r.text, date: r.created_at, mine: !!uid && r.user_id === uid,
});

/**
 * Shared reviews come from Supabase when it is configured and reachable.
 * Otherwise reviews live only in this browser.
 */
export function useReviews() {
  const [reviews, setReviews] = useState<Review[]>(loadLocal);
  const [remote, setRemote] = useState(false);
  const [loading, setLoading] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      try {
        const uid = await currentUserId(false);
        const { data, error } = await supabase.from('reviews')
          .select('id, tool, user_id, rating, name, text, created_at')
          .order('created_at', { ascending: false }).limit(1000);
        if (error || !data || !alive) return;
        setReviews(data.map((r) => toReview(r as Row, uid)));
        setRemote(true);
      } catch { /* stay in local mode */ }
      finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const saveLocal = (tool: string, rating: number, name: string, text: string) =>
    setReviews((prev) => {
      const next: Review[] = [
        { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tool, rating, name, text, date: new Date().toISOString(), mine: true },
        ...prev.filter((r) => !(r.tool === tool && r.mine)),
      ];
      persist(next);
      return next;
    });

  const save = useCallback(async (tool: string, rating: number, nameIn: string, textIn: string): Promise<boolean> => {
    const name = nameIn.trim().slice(0, 40);
    const text = textIn.trim().slice(0, 500);
    if (supabase && remote) {
      try {
        const uid = await currentUserId(true);
        if (!uid) return false;
        const { data, error } = await supabase.from('reviews')
          .upsert({ tool, user_id: uid, rating, name, text }, { onConflict: 'tool,user_id' })
          .select('id, tool, user_id, rating, name, text, created_at').single();
        if (error || !data) return false;
        setReviews((prev) => [toReview(data as Row, uid), ...prev.filter((r) => !(r.tool === tool && r.mine))]);
        return true;
      } catch { return false; }
    }
    saveLocal(tool, rating, name, text);
    return true;
  }, [remote]);

  const remove = useCallback(async (tool: string): Promise<boolean> => {
    if (supabase && remote) {
      try {
        const uid = await currentUserId(false);
        if (!uid) return false;
        const { error } = await supabase.from('reviews').delete().eq('tool', tool).eq('user_id', uid);
        if (error) return false;
      } catch { return false; }
    }
    setReviews((prev) => {
      const next = prev.filter((r) => !(r.tool === tool && r.mine));
      persist(next);
      return next;
    });
    return true;
  }, [remote]);

  const stats = useCallback((tool: string) => {
    const list = reviews.filter((r) => r.tool === tool);
    const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
    return { avg, count: list.length };
  }, [reviews]);

  return { reviews, save, remove, stats, shared: remote, loading };
}
