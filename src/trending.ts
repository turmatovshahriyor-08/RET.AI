import { useEffect, useRef, useState } from 'react';
import { currentUserId, getSupabase, supabaseConfigured } from './supabase';

export interface TrendRow { tool: string; views: number; saves: number; score: number }
export type TrendStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

const TIMEOUT_MS = 6000;

/**
 * Most viewed and most saved tools of the last 30 days, from the shared database.
 * Loaded only when the Trending view is opened. If the database (or its SQL) is not set up, status is 'unavailable'.
 */
export function useTrending(active: boolean) {
  const [state, setState] = useState<{ rows: TrendRow[]; status: TrendStatus }>({ rows: [], status: 'idle' });
  const started = useRef(false);

  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    setState({ rows: [], status: 'loading' });
    (async () => {
      try {
        const sb = supabaseConfigured ? await getSupabase() : null;
        if (!sb) { setState({ rows: [], status: 'unavailable' }); return; }
        const res = await Promise.race([
          sb.rpc('trending_tools', { days: 30 }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), TIMEOUT_MS)),
        ]);
        if (!res || res.error || !Array.isArray(res.data)) { setState({ rows: [], status: 'unavailable' }); return; }
        const rows = (res.data as Array<Record<string, unknown>>).map((r) => ({
          tool: String(r.tool), views: Number(r.views) || 0, saves: Number(r.saves) || 0, score: Number(r.score) || 0,
        }));
        setState({ rows, status: 'ready' });
      } catch {
        setState({ rows: [], status: 'unavailable' });
      }
    })();
  }, [active]);

  return state;
}

const seenViews = new Set<string>();

/** Counts one view per visitor, tool and day. Failures are ignored: statistics must never break the page. */
export async function trackView(tool: string): Promise<void> {
  if (!supabaseConfigured || seenViews.has(tool)) return;
  seenViews.add(tool);
  try {
    const sb = await getSupabase();
    const uid = await currentUserId(true);
    if (!sb || !uid) return;
    await sb.from('tool_views').upsert({ tool, user_id: uid }, { onConflict: 'tool,user_id,day', ignoreDuplicates: true });
  } catch { /* ignore */ }
}

/** Records or removes this visitor's save (the heart button). */
export async function trackSave(tool: string, saved: boolean): Promise<void> {
  if (!supabaseConfigured) return;
  try {
    const sb = await getSupabase();
    const uid = await currentUserId(saved);
    if (!sb || !uid) return;
    if (saved) await sb.from('tool_saves').upsert({ tool, user_id: uid }, { onConflict: 'tool,user_id', ignoreDuplicates: true });
    else await sb.from('tool_saves').delete().eq('tool', tool).eq('user_id', uid);
  } catch { /* ignore */ }
}
