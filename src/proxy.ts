// Runs before every matched request (Next.js 16 calls this "proxy";
// older versions call it "middleware.ts").
//
// What withAuth does on each request:
//  1. Public path? Let it through.
//  2. No tokens? Page requests (GET) are redirected to login.
//     POST/DELETE requests get a 401 JSON response instead of a redirect.
//  3. Access or ID token expired (or about to)? Use the refresh token to get
//     new ones and write them to cookies, so the user never notices.
//  4. Refresh token also expired or revoked? Treat it like step 2.
import { withAuth } from "@kinde-oss/kinde-auth-nextjs/middleware";
import type { NextRequest } from "next/server";

export default function proxy(req: NextRequest) {
  return withAuth(req, {
    // Everything is protected by default. "/" matches the home page only.
    publicPaths: ["/"],
    // After login, send people back to the page they originally asked for.
    isReturnToCurrentPage: true,
  });
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
  ],
};
