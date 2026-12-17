import { useEffect, useState } from 'react';

/** Milliseconds remaining until `endsAt` (never negative), ticking every 250ms. */
export function useCountdown(endsAt: number | null) {
  const [remaining, setRemaining] = useState(() => msLeft(endsAt));

  useEffect(() => {
    setRemaining(msLeft(endsAt));
    if (!endsAt) return;
    const id = setInterval(() => setRemaining(msLeft(endsAt)), 250);
    return () => clearInterval(id);
  }, [endsAt]);

  return remaining;
}

const msLeft = (endsAt: number | null) => (endsAt ? Math.max(0, endsAt - Date.now()) : 0);

export function formatMmSs(ms: number) {
  const total = Math.ceil(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
