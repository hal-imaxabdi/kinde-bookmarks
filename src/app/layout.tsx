import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Linkshelf",
  description: "Save links behind a real sign-in. A Next.js sample showing auth and session handling with Kinde.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <div className="h-1.5 bg-accent" />
        {children}
        <footer className="mx-auto w-full max-w-5xl px-6 py-8 text-sm text-muted">
          Built by Halima Abdirizak Mohamed · Auth by{" "}
          <a href="https://kinde.com" className="underline underline-offset-2 hover:text-ink">
            Kinde
          </a>
        </footer>
      </body>
    </html>
  );
}
