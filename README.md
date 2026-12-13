# RETint (RET.AI)

Catalog to discover, compare and review 43 AI tools. Vite + React + TypeScript + Tailwind, in a liquid-glass style. Interface and tool descriptions: English, Russian and Uzbek.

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
