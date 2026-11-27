"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Bookmark } from "@/lib/bookmarks";
import { apiRequest, SessionExpiredError } from "@/lib/api";
import { SessionExpiredBanner } from "./SessionExpiredBanner";

export function BookmarkList({ bookmarks }: { bookmarks: Bookmark[] }) {
  const router = useRouter();
  const [expired, setExpired] = useState(false);

  async function remove(id: string) {
    try {
      await apiRequest(`/api/bookmarks?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      if (err instanceof SessionExpiredError) setExpired(true);
    }
  }

  if (expired) return <SessionExpiredBanner draftSaved={false} />;

  if (bookmarks.length === 0) {
    return <div className="card text-muted">No links yet. Save your first one above.</div>;
  }

  return (
    <ul className="space-y-2">
      {bookmarks.map((b) => (
        <li key={b.id} className="flex items-center justify-between gap-4 rounded-[var(--radius-card)] bg-soft px-5 py-4">
          <a href={b.url} target="_blank" rel="noreferrer" className="min-w-0">
            <p className="truncate font-medium hover:underline">{b.title}</p>
            <p className="truncate text-sm text-muted">{b.url}</p>
          </a>
          <button
            onClick={() => remove(b.id)}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-muted hover:bg-white hover:text-red-700"
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
