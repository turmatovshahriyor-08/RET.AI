# RETint (RET.AI)

Catalog to discover, compare and review 81 AI tools across 18 categories. Vite + React + TypeScript + Tailwind, in a liquid-glass style. Interface and tool descriptions: English, Russian and Uzbek.

Live: https://turmatovshahriyor-08.github.io/RET.AI/

## Features
- Search across localized descriptions, category / price / favorites filters, sorting
- "Which tool fits me?" helper (goal, budget, Uzbek language)
- Compare up to 4 tools, shareable link and Telegram share
- 5-star ratings and reviews (shared through Supabase when configured, otherwise this browser only; save/delete errors are shown)
- Prices shown in USD and approximately in UZS (live rate, falls back to USD only)
- Installable as an app (PWA), one static page per tool for search engines

## Develop
```
npm install
npm run dev
npm run build
```
Pushing to `main` runs dependency refresh, npm audit reporting, TypeScript typecheck, ESLint and production build before GitHub Pages deployment. The workflow updates compatible locked dependencies and deploys through `.github/workflows/deploy.yml`.

## Edit the tools
All tools live in `src/data.ts`, one per line. Fields `priceUSD`, `uz`, `noVpn`, `localPay`, `openSource` are optional.
The "Works without VPN" and "Local payment" filters appear on their own as soon as any tool has `noVpn: true` or `localPay: true`; set them only after checking yourself.

## Shared reviews (Supabase)
1. Run `supabase/schema.sql` in the Supabase SQL Editor.
2. Authentication → Sign In / Providers → enable "Allow anonymous sign-ins".
3. `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are read from `.env.production` at build time. The anon key is public by design; Row Level Security in the SQL file is what protects the data.
4. To hide a review, set `hidden = true` on its row in the dashboard. Consider enabling CAPTCHA protection for anonymous sign-ins against spam.

## Google sign-in (Supabase)
1. In Supabase, open Authentication → Sign In / Providers → Google and enable the provider.
2. Create a Google OAuth Client ID in Google Cloud. Set its authorized redirect URI to the Supabase callback URL shown in the Google provider settings (usually `https://<project-ref>.supabase.co/auth/v1/callback`).
3. Paste the Google Client ID and Client Secret into the Supabase Google provider settings and save.
4. In Supabase Authentication → URL Configuration, add `https://turmatovshahriyor-08.github.io/RET.AI/` to the allowed redirect URLs.
5. Ensure the GitHub Pages build has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured as build-time environment variables. Never put the Google Client Secret in the frontend or GitHub repository.

The Google button links an existing anonymous session to Google where supported, preserving the user's existing review ownership.

## Trending AI (most viewed and most saved)
1. Run `supabase/trending.sql` in the Supabase SQL Editor (after `schema.sql`).
2. Opening a tool or pressing the heart records one anonymous view/save per visitor. The ranking (`views + 3 x saves`, last 30 days) is computed by the `trending_tools()` function and returns totals only.
3. Until the SQL is run, the Trending view falls back to the top picks and says so.

## Performance notes
- The Supabase library is a separate file, loaded when the browser is idle.
- On phones and touch screens the small glass surfaces have no backdrop blur; only the header and overlays blur.
- 24 cards are drawn at a time ("Show more"), off-screen cards are skipped by `content-visibility`.
