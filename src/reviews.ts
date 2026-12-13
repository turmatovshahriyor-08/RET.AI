import { useCallback, useState } from 'react';

export interface Review {
  id: string;
  tool: string;
  rating: number;
  name: string;
  text: string;
  date: string;
  mine: boolean;
}

const KEY = 'retint-reviews-v1';

function valid(r: unknown): r is Review {
  const x = r as Review;
  return !!x && typeof x.id === 'string' && typeof x.tool === 'string' &&
    typeof x.rating === 'number' && x.rating >= 1 && x.rating <= 5 &&
    typeof x.name === 'string' && typeof x.text === 'string' && typeof x.date === 'string';
}

function load(): Review[] {
  try {
    const raw = localStorage.getItem(KEY);
    const d = raw ? JSON.parse(raw) : [];
    return Array.isArray(d) ? d.filter(valid) : [];
  } catch {
    return [];
  }
}

function persist(list: Review[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage unavailable */ }
}

export function useReviews() {
  const [reviews, setReviews] = useState<Review[]>(load);

  // One review per tool per browser: saving again replaces it
  const save = useCallback((tool: string, rating: number, name: string, text: string) => {
    setReviews((prev) => {
      const next: Review[] = [
        {
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          tool,
          rating,
          name: name.trim().slice(0, 40),
          text: text.trim().slice(0, 500),
          date: new Date().toISOString(),
          mine: true,
        },
        ...prev.filter((r) => !(r.tool === tool && r.mine)),
      ];
      persist(next);
      return next;
    });
  }, []);

  const remove = useCallback((tool: string) => {
    setReviews((prev) => {
      const next = prev.filter((r) => !(r.tool === tool && r.mine));
      persist(next);
      return next;
    });
  }, []);

  const stats = useCallback((tool: string) => {
    const list = reviews.filter((r) => r.tool === tool);
    const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
    return { avg, count: list.length };
  }, [reviews]);

  return { reviews, save, remove, stats };
}
