# Linkshelf

Linkshelf is a small bookmarks app built with Next.js 16 and Kinde. You sign in, save links, and only you can see them. The bookmarks are kept simple on purpose. The point of the project is the authentication around them.

## What it does

Sign-up and sign-in go through Kinde's hosted login page, so the app never handles passwords. Kinde runs the OIDC flow and the SDK stores the resulting tokens in HTTP-only cookies.

The dashboard is protected. If you open it while signed out, you're sent to sign in and then brought back to the page you asked for. The user is read on the server, so the dashboard arrives already showing your name and your links, with no loading state or flash of signed-out content.

The project focuses most on what happens when a session ends. Access tokens are short-lived, and the app refreshes them in the background, so normally you never notice. If the whole session has ended, saving a link can't just redirect you to the login page, because the request comes from a button click rather than a page load. In that case the API returns a 401, the app tells you your session has expired, keeps what you typed, and puts it back in the form once you've signed in again.

## How it's put together

`src/proxy.ts` runs before every request. It protects every route except the home page and refreshes tokens when they're close to expiring. `src/app/api/auth/[kindeAuth]/route.ts` provides the login, logout and callback endpoints. The bookmarks API in `src/app/api/bookmarks/route.ts` checks the session again itself rather than relying only on the proxy. On the client, `src/lib/api.ts` is the one place that calls the API, and it turns a 401 into a session-expired state the form can react to.

To see the expired-session behaviour yourself, type a link, delete the `access_token`, `id_token` and `refresh_token` cookies in your browser's DevTools, then press Save.

## Notes

Bookmarks are stored in memory to keep the code focused on auth, so they reset whenever the server restarts.

To run it locally, copy `.env.local.example` to `.env.local`, fill in the details from a Kinde back-end web application, then run `npm install` and `npm run dev`.