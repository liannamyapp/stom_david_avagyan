/** Supabase REST (PostgREST) առանց supabase-js-ի — հանրային էջի բեռը փոքր պահելու համար */
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const headers = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

export class RestError extends Error {}

async function handle<T>(r: Response): Promise<T> {
  const text = await r.text();
  if (!r.ok) {
    let msg = text;
    try { msg = JSON.parse(text).message ?? text; } catch {}
    throw new RestError(msg);
  }
  return (text ? JSON.parse(text) : null) as T;
}

export function select<T>(path: string, init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } }) {
  return fetch(`${URL_}/rest/v1/${path}`, { ...init, headers }).then((r) => handle<T>(r));
}

export function rpc<T>(fn: string, body: unknown) {
  return fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers, body: JSON.stringify(body) }).then((r) => handle<T>(r));
}

export function insert(table: string, row: unknown) {
  return fetch(`${URL_}/rest/v1/${table}`, {
    method: "POST", headers: { ...headers, Prefer: "return=minimal" }, body: JSON.stringify(row),
  }).then((r) => handle<null>(r));
}
