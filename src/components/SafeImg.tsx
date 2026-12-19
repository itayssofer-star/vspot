import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react';

/**
 * <img> that always loads eagerly (no `loading="lazy"`: inside the app's scrolling <main>, some mobile
 * Safari / in-app WebView builds never trigger lazy images), retries once with a cache-buster if the request
 * fails (stale or interrupted cache entries), and only then swaps to `fallback`.
 */
export function SafeImg({
  src,
  fallback = null,
  ...rest
}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'loading' | 'onError'> & { src: string; fallback?: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  useEffect(() => setAttempt(0), [src]);

  if (attempt > 1) return <>{fallback}</>;
  const url = attempt === 0 ? src : `${src}${src.includes('?') ? '&' : '?'}retry=${Date.now()}`;
  return <img {...rest} src={url} decoding="async" onError={() => setAttempt((a) => a + 1)} />;
}
