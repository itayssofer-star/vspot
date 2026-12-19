import type { HangoutType } from '../data/hangouts';

/** An invite posted by any user, as returned by /api/hangouts. */
export interface SharedHangout {
  id: string;
  title: string;
  place: string;
  time: string;
  type: HangoutType;
  link?: string;
  posterName: string;
  createdAt: number;
  expiresAt: number;
  going: number;
  iAmGoing: boolean;
  mine: boolean;
}

export type PostError = 'rate' | 'invalid' | 'link' | 'network';

const DEVICE_KEY = 'vibespot.deviceId';

/** Random, anonymous per-device id (only a salted hash of it is stored server-side). */
function deviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

async function call<T>(method: 'GET' | 'POST', body?: unknown): Promise<T> {
  const res = await fetch('/api/hangouts', {
    method,
    headers: { 'x-device-id': deviceId(), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(data.error ?? 'network', res.status);
  return data;
}

export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
  }
}

export const hangoutsApi = {
  list: () => call<{ items: SharedHangout[] }>('GET').then((r) => r.items),
  create: (input: { title: string; place: string; time: string; type: HangoutType; link: string; posterName: string }) =>
    call<{ item: SharedHangout }>('POST', { action: 'create', ...input }).then((r) => r.item),
  going: (id: string, going: boolean) => call<{ going: number }>('POST', { action: 'going', id, going }).then((r) => r.going),
  report: (id: string) => call<{ ok: true }>('POST', { action: 'report', id }),
  remove: (id: string) => call<{ ok: true }>('POST', { action: 'delete', id }),
};

/** Maps a failed create() to a user-facing error kind. */
export function postErrorKind(e: unknown): PostError {
  if (e instanceof ApiError) {
    if (e.code === 'rate') return 'rate';
    if (e.code === 'link') return 'link';
    if (e.code === 'invalid') return 'invalid';
  }
  return 'network';
}
