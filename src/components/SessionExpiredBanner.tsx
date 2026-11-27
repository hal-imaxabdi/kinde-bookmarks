"use client";

import { LoginLink } from "@kinde-oss/kinde-auth-nextjs/components";

// Shown instead of a generic error when the API says the session is gone.
// Signing in again brings the user straight back to the dashboard.
export function SessionExpiredBanner({ draftSaved }: { draftSaved: boolean }) {
  return (
    <div role="alert" className="rounded-[var(--radius-card)] border-2 border-ink bg-white p-6">
      <p className="text-lg font-medium">Your session has expired</p>
      <p className="mt-1 text-muted">
        {draftSaved
          ? "We kept what you typed. Sign in again and it will be waiting for you."
          : "Sign in again to carry on."}
      </p>
      <LoginLink postLoginRedirectURL="/dashboard" className="btn-primary mt-4">
        Sign in again
      </LoginLink>
    </div>
  );
}
