import { useCallback, useEffect, useState } from 'react';

/** Evening window: ACTIVE_START_HOUR:00 → 00:00. Change to 20 for a 20:00 start. */
export const ACTIVE_START_HOUR = 19;
export const START_LABEL = `${String(ACTIVE_START_HOUR).padStart(2, '0')}:00`;

/** auto = real clock; live / off = demo overrides. */
export type DemoMode = 'auto' | 'live' | 'off';

const DAY = 24 * 60;
const NEXT_MODE: Record<DemoMode, DemoMode> = { auto: 'live', live: 'off', off: 'auto' };

export interface EveningStatus {
  now: Date;
  mode: DemoMode;
  isActive: boolean;
  /** Minutes until the next opening (0 while active). */
  minutesUntilOpen: number;
  cycleMode: () => void;
}

export function useEveningStatus(): EveningStatus {
  const [now, setNow] = useState(() => new Date());
  const [mode, setMode] = useState<DemoMode>('auto');

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const start = ACTIVE_START_HOUR * 60;
  const clockActive = minutesNow >= start; // window ends at midnight
  const isActive = mode === 'auto' ? clockActive : mode === 'live';

  let minutesUntilOpen = 0;
  if (!isActive) minutesUntilOpen = minutesNow < start ? start - minutesNow : DAY - minutesNow + start;

  const cycleMode = useCallback(() => setMode((m) => NEXT_MODE[m]), []);

  return { now, mode, isActive, minutesUntilOpen, cycleMode };
}
