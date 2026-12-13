import { useEffect, useState } from 'react';

const KEY = 'retint-uzs-rate';
const TTL = 12 * 60 * 60 * 1000;

function cached(): number | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && typeof d.v === 'number' && Date.now() - d.t < TTL) return d.v;
  } catch { /* ignore */ }
  return null;
}

/** UZS per 1 USD, or null when it cannot be fetched (prices then show in USD only). */
export function useRate(): number | null {
  const [rate, setRate] = useState<number | null>(cached);
  useEffect(() => {
    if (rate) return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        const j = await res.json();
        const v = j?.rates?.UZS;
        if (typeof v === 'number' && v > 1000 && alive) {
          setRate(v);
          try { localStorage.setItem(KEY, JSON.stringify({ v, t: Date.now() })); } catch { /* ignore */ }
        }
      } catch { /* offline or blocked */ }
    })();
    return () => { alive = false; };
  }, [rate]);
  return rate;
}
