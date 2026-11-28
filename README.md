# Breltz Returns Console

Prototype for the Hawky.ai PM/FDE assignment. Next.js 15 (App Router), TypeScript, Tailwind 3, lucide icons.
No backend and no integrations: every screen reads from `lib/data.ts`.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Where things are

| File | What it holds |
|---|---|
| `lib/data.ts` | Sample dataset. Figures from the discovery call vs illustrative ones are noted at the top |
| `lib/econ.ts` | Return-adjusted ROAS and contribution maths, reason-mix weighting |
| `lib/claims.ts` | Rule-based claim check against the spec card |
| `lib/store.tsx` | Shared state: assumptions, paused ads, action board |
| `app/*` | Overview, Returns, Ads, Actions screens |
| `components/*` | Shell, UI primitives, charts, customer return flow |

## Deploy to shambhu.dev

The build is a plain static export (`output: 'export'`), so any host works.

**Subdomain (recommended), e.g. breltz.shambhu.dev**
1. Push this folder to a GitHub repo.
2. Import it in Vercel (or Netlify). Defaults are fine, no environment variables.
3. Add the domain `breltz.shambhu.dev` in the project settings.
4. At your DNS provider add the record the host shows (Vercel: `CNAME breltz → cname.vercel-dns.com`).

**Sub-path, e.g. shambhu.dev/breltz**
```bash
NEXT_PUBLIC_BASE_PATH=/breltz npm run build
```
Serve the contents of `out/` at `/breltz/`. If the main site is also Next.js, copy `out/` into `public/breltz/` and add rewrites for `/breltz` and `/breltz/:page` to `/breltz/index.html` and `/breltz/:page/index.html`.
