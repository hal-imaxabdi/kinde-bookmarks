// A deliberately tiny in-memory store, keyed by the Kinde user ID.
// Data resets when the server restarts. Swap this file for a real database
// (Postgres, SQLite, Upstash...) without touching the auth code.

export type Bookmark = {
  id: string;
  url: string;
  title: string;
  createdAt: string;
};

const globalStore = globalThis as unknown as {
  __bookmarks?: Map<string, Bookmark[]>;
};
const store = (globalStore.__bookmarks ??= new Map<string, Bookmark[]>());

export function listBookmarks(userId: string): Bookmark[] {
  return store.get(userId) ?? [];
}

export function addBookmark(userId: string, url: string, title: string): Bookmark {
  const bookmark: Bookmark = {
    id: crypto.randomUUID(),
    url,
    title: title || new URL(url).hostname,
    createdAt: new Date().toISOString(),
  };
  store.set(userId, [bookmark, ...listBookmarks(userId)]);
  return bookmark;
}

export function removeBookmark(userId: string, id: string): void {
  store.set(
    userId,
    listBookmarks(userId).filter((b) => b.id !== id),
  );
}
