import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

const PREFIX = 'vibespot.';

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** useState that mirrors its value to localStorage (JSON). Storage errors (quota, private mode) are ignored. */
export function usePersistentState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStored(key, initial));

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable — keep working in memory */
    }
  }, [key, value]);

  return [value, setValue];
}
