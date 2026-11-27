import Link from "next/link";
import { LoginLink, RegisterLink } from "@kinde-oss/kinde-auth-nextjs/components";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

const features = [
  { title: "Sign in and out", body: "Email sign-in handled by Kinde. The app never sees a password." },
  { title: "Protected pages", body: "Open /dashboard signed out and you're sent to sign in, then brought back." },
  { title: "User on the server", body: "Your name and bookmarks arrive in the HTML. No loading spinner." },
  { title: "Expired sessions", body: "If your session ends mid-edit, you're told plainly and your draft is kept." },
];

// Auth pages depend on the visitor's cookies, so render them per request.
export const instant = false;

// The only public page. It still reads the session, so signed-in visitors
// see a shortcut to their dashboard instead of the sign-in buttons.
export default async function Home() {
  const { isAuthenticated } = getKindeServerSession();
  const signedIn = await isAuthenticated();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16">
      <p className="text-lg font-semibold tracking-tight">Linkshelf</p>

      <section className="mt-16 max-w-2xl space-y-6">
        <h1 className="text-5xl font-normal tracking-tight">Your links, behind a real sign&#8209;in.</h1>
        <p className="text-lg text-muted">
          A small Next.js app for saving links. The bookmarks are simple on purpose. The
          interesting part is the authentication around them.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          {signedIn ? (
            <Link href="/dashboard" className="btn-primary">
              Go to your links
            </Link>
          ) : (
            <>
              <LoginLink postLoginRedirectURL="/dashboard" className="btn-primary">
                Sign in
              </LoginLink>
              <RegisterLink postLoginRedirectURL="/dashboard" className="btn-secondary">
                Create an account
              </RegisterLink>
            </>
          )}
        </div>
      </section>

      <section className="mt-20 grid gap-4 sm:grid-cols-2">
        {features.map((f) => (
          <div key={f.title} className="card">
            <h2 className="font-medium">{f.title}</h2>
            <p className="mt-2 text-muted">{f.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
