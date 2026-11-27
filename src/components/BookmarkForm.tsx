"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, saveDraft, SessionExpiredError, takeDraft } from "@/lib/api";
import { SessionExpiredBanner } from "./SessionExpiredBanner";

export function BookmarkForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [saving, setSaving] = useState(false);
  const [restored, setRestored] = useState(false);

  // If we were sent to login mid-edit, put the draft back in the form.
  // sessionStorage only exists in the browser, so this has to run in an effect.
  useEffect(() => {
    const draft = takeDraft();
    if (draft) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setUrl(draft.url);
      setTitle(draft.title);
      setRestored(true);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await apiRequest("/api/bookmarks", {
        method: "POST",
        body: JSON.stringify({ url, title }),
      });
      if (!res.ok) {
        setError("That doesn't look like a valid link. Include http:// or https://.");
        return;
      }
      setUrl("");
      setTitle("");
      setRestored(false);
      router.refresh(); // re-run the server component to show the new bookmark
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        saveDraft({ url, title });
        setExpired(true);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (expired) return <SessionExpiredBanner draftSaved={Boolean(url || title)} />;

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-[var(--radius-card)] border border-line bg-white p-6">
      <h2 className="text-lg font-medium">Save a link</h2>
      {restored && (
        <p className="text-sm text-muted">Welcome back. Here&apos;s what you were saving.</p>
      )}
      <input
        type="url"
        required
        placeholder="https://example.com"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="input"
      />
      <input
        type="text"
        placeholder="Title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="input"
      />
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={saving}
        className="btn-primary w-full sm:w-auto"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
