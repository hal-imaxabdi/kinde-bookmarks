# Linkshelf

Linkshelf is a small bookmarks application built with Next.js 16 and Kinde. Users sign in, save links, and see only their own. The bookmarks feature is intentionally simple. The focus of the project is the authentication around it.

**Live demo:** https://linkshelf-alpha.vercel.app

![Linkshelf demo: saving a link, the session expiring, and the unsaved link being restored after signing in again](docs/demo.gif)

## Why I built this

Most authentication demos stop once the user is signed in. I wanted to look at what happens after that: when a token expires, when a session ends in the middle of a task, or when a request arrives without valid credentials. These moments are easy to overlook, but they shape how reliable an application feels. Linkshelf is a small, focused way to work through them using Kinde.

## What it does

Sign-up and sign-in go through Kinde's hosted login page, so the application never handles passwords. Kinde runs the OIDC flow, and the SDK stores the resulting tokens in HTTP-only cookies.

The dashboard is protected. A user who opens it while signed out is sent to sign in and then returned to the page they originally requested. User details are read on the server, so the dashboard arrives already showing the user's name and links, without a loading state or a flash of signed-out content.

The project pays particular attention to what happens when a session ends. Access tokens are short-lived, and the application refreshes them in the background, so in normal use this is invisible. When the whole session has ended, however, saving a link cannot simply redirect to the login page, because the request comes from a button click rather than a page load. In that case the API returns a 401, the application explains that the session has expired, preserves what the user typed, and restores it to the form once they have signed in again.

## How it is put together

`src/proxy.ts` runs before every request. It protects every route except the home page and refreshes tokens when they are close to expiring. `src/app/api/auth/[kindeAuth]/route.ts` provides the login, logout and callback endpoints. The bookmarks API in `src/app/api/bookmarks/route.ts` verifies the session itself rather than relying on the proxy alone. On the client, `src/lib/api.ts` is the single place that calls the API, and it turns a 401 response into a session-expired state that the form can respond to.

To see the expired-session behaviour, type a link, delete the `access_token`, `id_token` and `refresh_token` cookies in your browser's DevTools, then press Save.

## Notes

Bookmarks are stored in Upstash Redis in production. When running locally without Redis credentials, they are kept in memory and reset when the server restarts.

To run the project locally, copy `.env.local.example` to `.env.local`, add the details from a Kinde back-end web application, then run `npm install` and `npm run dev`.
