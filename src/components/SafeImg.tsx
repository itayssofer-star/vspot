import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react';

/** Back-off between retries after a failed load (ms). */
const RETRY_DELAYS = [0, 1200, 3500, 8000, 20000];

/**
 * <img> that always loads eagerly (no `loading="lazy"`: inside the app's scrolling <main>, some mobile
 * Safari / in-app WebView builds never trigger lazy images) and never gives up for good: after a failure it
 * shows `fallback` but keeps retrying in the background with a cache-buster (back-off, and again when the
 * connection comes back), swapping the real photo in as soon as it loads.
 */
export function SafeImg({
  src,
  fallback = null,
  style,
  ...rest
}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'loading' | 'onError' | 'onLoad'> & { src: string; fallback?: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setAttempt(0);
    setFailed(false);
  }, [src]);

  // Retry when the device comes back online
  useEffect(() => {
    if (!failed) return;
    const retry = () => setAttempt((a) => a + 1);
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [failed]);

  const onError = () => {
    if (attempt >= 1) setFailed(true);
    const delay = RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)];
    if (attempt < RETRY_DELAYS.length) window.setTimeout(() => setAttempt((a) => a + 1), delay);
  };

  if (!src) return <>{fallback}</>;
  const url = attempt === 0 || src.startsWith('data:') ? src : `${src}${src.includes('?') ? '&' : '?'}retry=${attempt}-${Date.now()}`;
  return (
    <>
      {failed && fallback}
      <img
        {...rest}
        src={url}
        decoding="async"
        onLoad={() => setFailed(false)}
        onError={onError}
        style={failed ? { ...style, display: 'none' } : style}
      />
    </>
  );
}
