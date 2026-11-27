// One place that knows how to talk to our API and recognise an expired
// session. Components call this instead of fetch() directly.

export class SessionExpiredError extends Error {
  constructor() {
    super("Your session has expired");
  }
}

export async function apiRequest(input: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  // 401 comes either from the proxy (refresh token no longer valid) or from
  // our route handler's own check. Both mean the same thing to the UI.
  if (res.status === 401) throw new SessionExpiredError();
  return res;
}

// Saving the user's half-typed bookmark so it survives the trip to the
// login page and back. sessionStorage is per-tab and cleared when it closes.
const DRAFT_KEY = "bookmark-draft";

export type Draft = { url: string; title: string };

export function saveDraft(draft: Draft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage can be unavailable (private mode, etc.). Losing the draft is OK.
  }
}

export function takeDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    sessionStorage.removeItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}
