import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { LogoutLink } from "@kinde-oss/kinde-auth-nextjs/components";
import Link from "next/link";
import { redirect } from "next/navigation";
import { listBookmarks } from "@/lib/bookmarks";
import { BookmarkForm } from "@/components/BookmarkForm";
import { BookmarkList } from "@/components/BookmarkList";
import { SessionPanel } from "@/components/SessionPanel";

// Auth pages depend on the visitor's cookies, so render them per request.
export const instant = false;

// A protected page. The proxy has already checked the session (and refreshed
// tokens if needed) before this runs. We read the user on the server, so
// their details and bookmarks arrive in the HTML with no loading spinner.
export default async function Dashboard() {
  const { isAuthenticated, getUser, getAccessToken } = getKindeServerSession();

  // Belt and braces: the proxy should have stopped signed-out users already.
  const user = (await isAuthenticated()) ? await getUser() : null;
  if (!user) redirect("/api/auth/login?post_login_redirect_url=/dashboard");

  const accessToken = await getAccessToken();
  const bookmarks = await listBookmarks(user.id);
  const name = user.given_name ?? user.email ?? "there";
  const initial = name.charAt(0).toUpperCase();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <header className="flex items-center justify-between gap-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Linkshelf
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden text-right text-sm sm:block">
            <p className="font-medium">{name}</p>
            <p className="text-muted">{user.email}</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-medium text-white">
            {initial}
          </span>
          <LogoutLink className="btn-secondary px-4 py-2 text-sm">Sign out</LogoutLink>
        </div>
      </header>

      <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-normal tracking-tight">Your links</h1>
        <SessionPanel expiresAt={accessToken?.exp ?? null} />
      </div>

      <div className="mt-8 space-y-6">
        <BookmarkForm />
        <BookmarkList bookmarks={bookmarks} />
      </div>
    </main>
  );
}