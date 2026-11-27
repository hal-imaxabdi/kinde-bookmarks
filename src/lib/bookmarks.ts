// Bookmarks storage, keyed by the Kinde user ID.
//
// In production this uses Upstash Redis through its REST API, so data survives
// across Vercel's short-lived serverless instances. When no Redis credentials
// are set (for example when running locally), it falls back to memory, which
// resets whenever the server restarts.

export type Bookmark = {
  id: string;
  url: string;
  title: string;
  createdAt: string;
};

// The Vercel + Upstash integration may name these either way.
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const useRedis = Boolean(REDIS_URL && REDIS_TOKEN);

const key = (userId: string) => `bookmarks:${userId}`;

async function redis<T>(command: string[]): Promise<T> {
  const res = await fetch(REDIS_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(`Redis error: ${data.error ?? res.status}`);
  return data.result as T;
}

const globalStore = globalThis as unknown as { __bookmarks?: Map<string, Bookmark[]> };
const memory = (globalStore.__bookmarks ??= new Map<string, Bookmark[]>());

async function read(userId: string): Promise<Bookmark[]> {
  if (!useRedis) return memory.get(userId) ?? [];
  const raw = await redis<string | null>(["GET", key(userId)]);
  return raw ? (JSON.parse(raw) as Bookmark[]) : [];
}

async function write(userId: string, bookmarks: Bookmark[]): Promise<void> {
  if (!useRedis) {
    memory.set(userId, bookmarks);
    return;
  }
  await redis(["SET", key(userId), JSON.stringify(bookmarks)]);
}

export async function listBookmarks(userId: string): Promise<Bookmark[]> {
  return read(userId);
}

export async function addBookmark(userId: string, url: string, title: string): Promise<Bookmark> {
  const bookmark: Bookmark = {
    id: crypto.randomUUID(),
    url,
    title: title || new URL(url).hostname,
    createdAt: new Date().toISOString(),
  };
  await write(userId, [bookmark, ...(await read(userId))]);
  return bookmark;
}

export async function removeBookmark(userId: string, id: string): Promise<void> {
  await write(
    userId,
    (await read(userId)).filter((b) => b.id !== id),
  );
}