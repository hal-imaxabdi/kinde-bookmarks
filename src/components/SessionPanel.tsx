"use client";

import { useEffect, useState } from "react";

// A small status pill showing when the current access token is refreshed.
// When the countdown ends nothing breaks: the next request goes through the
// proxy, which swaps the refresh token for a new access token.
function formatRemaining(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${seconds % 60}s`;
}

export function SessionPanel({ expiresAt }: { expiresAt: number | null }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Math.floor(Date.now() / 1000));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const remaining = expiresAt && now ? expiresAt - now : null;

  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-soft px-4 py-2 text-sm text-muted">
      <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
      <span>
        Session active
        {remaining !== null &&
          (remaining > 0
            ? ` · token refreshes in ${formatRemaining(remaining)}`
            : " · token refreshes on your next action")}
      </span>
    </div>
  );
}