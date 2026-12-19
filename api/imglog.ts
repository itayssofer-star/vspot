/**
 * Temporary diagnostics: the client reports image loads that keep failing, so the exact error shows up in the
 * Vercel function logs ("[imglog] ..."). No personal data: the image URL, which stage failed, the HTTP status /
 * error text, online state and the browser user agent.
 */
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '');

export async function POST(req: Request) {
  try {
    const b = (await req.json()) as Record<string, unknown>;
    console.log(
      '[imglog]',
      JSON.stringify({
        src: clip(b.src, 300),
        stage: clip(b.stage, 20),
        status: clip(b.status, 10),
        error: clip(b.error, 300),
        type: clip(b.type, 60),
        online: clip(b.online, 5),
        page: clip(b.page, 120),
        ua: clip(req.headers.get('user-agent'), 220),
      }),
    );
  } catch {
    /* ignore malformed */
  }
  return new Response(null, { status: 204 });
}
