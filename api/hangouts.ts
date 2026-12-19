/**
 * Shared "Hangouts tonight" invites (Vercel Function, Node runtime) backed by Neon Postgres (DATABASE_URL).
 *
 *   GET  /api/hangouts                              → { items: SharedHangout[] }
 *   POST /api/hangouts { action: 'create', ... }    → { item }
 *   POST /api/hangouts { action: 'going', id, going }
 *   POST /api/hangouts { action: 'report', id }
 *   POST /api/hangouts { action: 'delete', id }      (own posts only)
 *
 * Guards: length limits, http(s) / WhatsApp links only, 3 posts per device per hour (+ a looser per-IP cap),
 * posts expire at 05:00 Israel time after their night, and a post is hidden after 3 reports from different devices.
 * The client sends a random per-device id (X-Device-Id); only salted hashes of it and of the IP are stored.
 */
import { neon } from '@neondatabase/serverless';
import { createHash } from 'node:crypto';

const sql = neon(process.env.DATABASE_URL!);
const SALT = process.env.HASH_SALT ?? 'vibespot-hangouts';

const POSTS_PER_HOUR_DEVICE = 3;
const POSTS_PER_HOUR_IP = 8;
const HIDE_AFTER_REPORTS = 3;
const LIST_LIMIT = 50;

let schemaReady: Promise<unknown> | null = null;
function ensureSchema() {
  schemaReady ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS hangouts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title text NOT NULL,
      place text NOT NULL,
      start_time text NOT NULL,
      type text NOT NULL CHECK (type IN ('party', 'meetup')),
      link text,
      poster_name text NOT NULL,
      device_hash text NOT NULL,
      ip_hash text NOT NULL,
      hidden boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL
    )`;
    await sql`CREATE INDEX IF NOT EXISTS hangouts_live_idx ON hangouts (expires_at, created_at DESC) WHERE NOT hidden`;
    await sql`CREATE TABLE IF NOT EXISTS hangout_going (
      hangout_id uuid NOT NULL REFERENCES hangouts(id) ON DELETE CASCADE,
      device_hash text NOT NULL,
      PRIMARY KEY (hangout_id, device_hash)
    )`;
    await sql`CREATE TABLE IF NOT EXISTS hangout_reports (
      hangout_id uuid NOT NULL REFERENCES hangouts(id) ON DELETE CASCADE,
      device_hash text NOT NULL,
      PRIMARY KEY (hangout_id, device_hash)
    )`;
  })().catch((e) => {
    schemaReady = null; // retry on the next request
    throw e;
  });
  return schemaReady;
}

const hash = (v: string) => createHash('sha256').update(`${SALT}:${v}`).digest('hex');

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function identity(req: Request) {
  const device = (req.headers.get('x-device-id') ?? '').trim();
  if (!/^[A-Za-z0-9-]{16,64}$/.test(device)) return null;
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  return { device: hash(device), ip: hash(ip) };
}

/** Collapse whitespace, drop control characters, cap length. */
function clean(v: unknown, max: number) {
  if (typeof v !== 'string') return '';
  return v
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Same rules as the client: full http(s) URL, bare domain, or phone number → WhatsApp. Anything else is refused. */
function normalizeLink(raw: unknown): string | null | undefined {
  const v = clean(raw, 300);
  if (!v) return null; // no link
  const digits = v.replace(/[\s()-]/g, '');
  if (/^\+?\d{9,15}$/.test(digits)) {
    const intl = digits.startsWith('+') ? digits.slice(1) : digits.startsWith('0') ? `972${digits.slice(1)}` : digits;
    return `https://wa.me/${intl}`;
  }
  const candidate = /^https?:\/\//i.test(v) ? v : /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v) ? `https://${v}` : '';
  try {
    const u = new URL(candidate);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : undefined;
  } catch {
    return undefined; // invalid
  }
}

type Row = {
  id: string;
  title: string;
  place: string;
  start_time: string;
  type: 'party' | 'meetup';
  link: string | null;
  poster_name: string;
  created_at: string;
  expires_at: string;
  going: number;
  i_am_going: boolean;
  mine: boolean;
};

const toItem = (r: Row) => ({
  id: r.id,
  title: r.title,
  place: r.place,
  time: r.start_time,
  type: r.type,
  link: r.link ?? undefined,
  posterName: r.poster_name,
  createdAt: new Date(r.created_at).getTime(),
  expiresAt: new Date(r.expires_at).getTime(),
  going: Number(r.going),
  iAmGoing: r.i_am_going,
  mine: r.mine,
});

async function list(device: string) {
  const rows = (await sql`
    SELECT h.id, h.title, h.place, h.start_time, h.type, h.link, h.poster_name, h.created_at, h.expires_at,
           (SELECT count(*) FROM hangout_going g WHERE g.hangout_id = h.id)::int AS going,
           EXISTS (SELECT 1 FROM hangout_going g WHERE g.hangout_id = h.id AND g.device_hash = ${device}) AS i_am_going,
           (h.device_hash = ${device}) AS mine
    FROM hangouts h
    WHERE NOT h.hidden AND h.expires_at > now()
    ORDER BY h.created_at DESC
    LIMIT ${LIST_LIMIT}`) as Row[];
  return rows.map(toItem);
}

export async function GET(req: Request) {
  const who = identity(req);
  if (!who) return json({ error: 'device' }, 400);
  try {
    await ensureSchema();
    return json({ items: await list(who.device) });
  } catch (e) {
    console.error('hangouts GET', e);
    return json({ error: 'server' }, 500);
  }
}

export async function POST(req: Request) {
  const who = identity(req);
  if (!who) return json({ error: 'device' }, 400);
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'body' }, 400);
  }

  try {
    await ensureSchema();
    const id = typeof body.id === 'string' && /^[0-9a-f-]{36}$/i.test(body.id) ? body.id : null;

    switch (body.action) {
      case 'create': {
        const title = clean(body.title, 90);
        const place = clean(body.place, 60);
        const time = clean(body.time, 5);
        const type = body.type === 'meetup' ? 'meetup' : body.type === 'party' ? 'party' : null;
        const posterName = clean(body.posterName, 30); // empty → each reader sees "Guest" in their own language
        const link = normalizeLink(body.link);
        if (title.length < 3 || place.length < 2 || !type || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return json({ error: 'invalid' }, 422);
        if (link === undefined) return json({ error: 'link' }, 422);

        const [rate] = (await sql`
          SELECT count(*) FILTER (WHERE device_hash = ${who.device})::int AS by_device,
                 count(*) FILTER (WHERE ip_hash = ${who.ip})::int AS by_ip
          FROM hangouts WHERE created_at > now() - interval '1 hour'`) as { by_device: number; by_ip: number }[];
        if (rate.by_device >= POSTS_PER_HOUR_DEVICE || rate.by_ip >= POSTS_PER_HOUR_IP) return json({ error: 'rate' }, 429);

        // Expires at the 05:00 (Israel time) that ends this night
        const [row] = (await sql`
          INSERT INTO hangouts (title, place, start_time, type, link, poster_name, device_hash, ip_hash, expires_at)
          VALUES (${title}, ${place}, ${time}, ${type}, ${link}, ${posterName}, ${who.device}, ${who.ip},
            (date_trunc('day', (now() AT TIME ZONE 'Asia/Jerusalem') - interval '5 hours') + interval '1 day 5 hours') AT TIME ZONE 'Asia/Jerusalem')
          RETURNING id, title, place, start_time, type, link, poster_name, created_at, expires_at,
                    0 AS going, false AS i_am_going, true AS mine`) as Row[];
        return json({ item: toItem(row) }, 201);
      }

      case 'going': {
        if (!id) return json({ error: 'id' }, 400);
        if (body.going) {
          await sql`INSERT INTO hangout_going (hangout_id, device_hash)
                    SELECT ${id}, ${who.device} WHERE EXISTS (SELECT 1 FROM hangouts WHERE id = ${id} AND NOT hidden)
                    ON CONFLICT DO NOTHING`;
        } else {
          await sql`DELETE FROM hangout_going WHERE hangout_id = ${id} AND device_hash = ${who.device}`;
        }
        const [c] = (await sql`SELECT count(*)::int AS n FROM hangout_going WHERE hangout_id = ${id}`) as { n: number }[];
        return json({ going: c.n });
      }

      case 'report': {
        if (!id) return json({ error: 'id' }, 400);
        await sql`INSERT INTO hangout_reports (hangout_id, device_hash)
                  SELECT ${id}, ${who.device} WHERE EXISTS (SELECT 1 FROM hangouts WHERE id = ${id} AND device_hash <> ${who.device})
                  ON CONFLICT DO NOTHING`;
        await sql`UPDATE hangouts SET hidden = true
                  WHERE id = ${id} AND (SELECT count(*) FROM hangout_reports WHERE hangout_id = ${id}) >= ${HIDE_AFTER_REPORTS}`;
        return json({ ok: true });
      }

      case 'delete': {
        if (!id) return json({ error: 'id' }, 400);
        await sql`DELETE FROM hangouts WHERE id = ${id} AND device_hash = ${who.device}`;
        return json({ ok: true });
      }

      default:
        return json({ error: 'action' }, 400);
    }
  } catch (e) {
    console.error('hangouts POST', e);
    return json({ error: 'server' }, 500);
  }
}
