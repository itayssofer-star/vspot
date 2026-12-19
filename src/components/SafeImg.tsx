import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react';

/** Back-off between retries after a failed load (ms). */
const RETRY_DELAYS = [0, 1200, 3500, 8000, 20000];

/** Temporary diagnostics: report each failing image once per page load to /api/imglog (Vercel logs). */
const reported = new Set<string>();
function report(src: string, stage: string, info: { status?: number; error?: string; type?: string }) {
  const key = `${stage}:${src.split('?')[0]}`;
  if (reported.has(key) || reported.size > 40) return;
  reported.add(key);
  const body = JSON.stringify({ src, stage, ...info, online: navigator.onLine, page: location.pathname + location.search });
  try {
    if (!navigator.sendBeacon?.('/api/imglog', new Blob([body], { type: 'application/json' }))) {
      fetch('/api/imglog', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
    }
  } catch {
    /* diagnostics must never break the page */
  }
  console.warn('[SafeImg] image failed', stage, src, info);
}

/** Photos fetched as blobs (fallback path), shared across components. */
const blobCache = new Map<string, Promise<string | null>>();

/**
 * Downloads the image with fetch() and returns an object URL. Used when plain <img> loads keep failing:
 * fetch is a different request type, so it gets past image-specific blocking (data-saver / "block images"
 * modes, some content blockers) and broken HTTP-cache entries for the image URL.
 */
function fetchAsBlobUrl(src: string) {
  let p = blobCache.get(src);
  if (!p) {
    p = fetch(src, { cache: 'reload', credentials: 'same-origin' })
      .then((r) => {
        if (!r.ok) {
          report(src, 'fetch', { status: r.status, type: r.headers.get('content-type') ?? '' });
          return Promise.reject(new Error(String(r.status)));
        }
        return r.blob();
      })
      .then((b) => {
        if (b.size > 0) return URL.createObjectURL(b);
        report(src, 'fetch', { error: 'empty body', type: b.type });
        return null;
      })
      .catch((e: unknown) => {
        report(src, 'fetch', { error: e instanceof Error ? e.message : String(e) });
        return null;
      })
      .then((u) => {
        if (!u) blobCache.delete(src); // allow a later try
        return u;
      });
    blobCache.set(src, p);
  }
  return p;
}

/**
 * <img> that always loads eagerly (no `loading="lazy"`: inside the app's scrolling <main>, some mobile
 * Safari / in-app WebView builds never trigger lazy images) and never gives up for good: after a failure it
 * shows `fallback`, tries the fetch()/blob path, and keeps retrying with back-off (and when the connection
 * comes back), swapping the real photo in as soon as it loads.
 */
export function SafeImg({
  src,
  fallback = null,
  style,
  ...rest
}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'loading' | 'onError' | 'onLoad'> & { src: string; fallback?: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const triedBlob = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    setAttempt(0);
    setFailed(false);
    setBlobUrl(null);
    triedBlob.current = false;
  }, [src]);

  // Retry when the device comes back online
  useEffect(() => {
    if (!failed) return;
    const retry = () => {
      triedBlob.current = false;
      setAttempt((a) => a + 1);
    };
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [failed]);

  const onError = () => {
    if (attempt >= 1) setFailed(true);
    if (attempt >= 1) report(src, 'img', { error: `img onerror (attempt ${attempt + 1})` });
    // From the second failure on: try the fetch()/blob path (once per round)
    if (attempt >= 1 && !triedBlob.current && !src.startsWith('data:')) {
      triedBlob.current = true;
      fetchAsBlobUrl(src).then((u) => {
        if (u && alive.current) setBlobUrl(u);
      });
    }
    const delay = RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)];
    if (attempt < RETRY_DELAYS.length) window.setTimeout(() => alive.current && setAttempt((a) => a + 1), delay);
  };

  if (!src) {
    report('(empty)', 'nosrc', { error: 'missing src' });
    return <>{fallback}</>;
  }
  const url = blobUrl ?? (attempt === 0 || src.startsWith('data:') ? src : `${src}${src.includes('?') ? '&' : '?'}retry=${attempt}-${Date.now()}`);
  return (
    <>
      {failed && fallback}
      <img
        {...rest}
        src={url}
        decoding="async"
        onLoad={() => setFailed(false)}
        onError={blobUrl ? undefined : onError}
        style={failed ? { ...style, display: 'none' } : style}
      />
    </>
  );
}
