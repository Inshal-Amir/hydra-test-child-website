# ForexPro Demo — Hydra-Compatible Website

This is a minimal demonstration website built to integrate with the **Hydra Marketing Agent** platform. Hydra calls this site's admin APIs to publish blog posts, fetch analytics, and manage content remotely.

## Features

- All 15 Hydra admin APIs implemented under `/api/admin/*`
- HMAC-SHA256 signature validation (5-min replay window + timing-safe comparison)
- SQLite (better-sqlite3) for content storage — file-based locally, in-memory on Vercel
- Public-facing homepage + blog (`/blog/[slug]`)
- Public newsletter signup (`POST /api/public/newsletter`)
- Auto-seeded with 1 demo post

## Local Development

```bash
pnpm install
cp .env.example .env.local   # edit secrets
pnpm dev
```

Visit http://localhost:3005

> **Note:** `better-sqlite3` is a native module. pnpm 11 gates build scripts — this repo
> approves it via `onlyBuiltDependencies` in `pnpm-workspace.yaml`. If the native binding
> fails to load after install, rebuild it with:
> `pnpm rebuild better-sqlite3` (needs Python 3 + Xcode command-line tools on macOS).

## API Endpoints

All `/api/admin/*` endpoints require three headers and a valid HMAC-SHA256 signature:

- `X-Request-Id` — UUID for tracing
- `X-Request-Timestamp` — Unix timestamp (seconds)
- `X-Request-Signature` — `HMAC(secret, "${timestamp}.${METHOD}.${path}.${bodyHash}")`

Where `bodyHash = HMAC("body-hash", JSON.stringify(body)).slice(0,16)` (empty string for no body).

| # | Method | Path | Purpose |
|---|--------|------|---------|
| 1 | POST | `/api/admin/posts` | Create post |
| 2 | GET | `/api/admin/posts` | List posts |
| 3 | GET | `/api/admin/posts/:id` | Get post |
| 4 | PUT | `/api/admin/posts/:id` | Update post |
| 5 | DELETE | `/api/admin/posts/:id` | Delete post |
| 6 | POST | `/api/admin/posts/:id/publish` | Publish |
| 7 | POST | `/api/admin/posts/:id/unpublish` | Unpublish |
| 8 | GET | `/api/admin/analytics/overview` | Site metrics |
| 9 | GET | `/api/admin/analytics/posts/:id` | Per-post stats |
| 10 | GET | `/api/admin/analytics/traffic-sources` | Traffic breakdown |
| 11 | GET | `/api/admin/analytics/keywords` | SERP rankings |
| 12 | GET | `/api/admin/analytics/leads` | Lead captures |
| 13 | GET | `/api/admin/health` | Health check (Hydra polls this) |
| 14 | GET | `/api/admin/sync/status` | Sync queue status |
| 15 | POST | `/api/admin/cache/clear` | Clear caches |

Analytics endpoints (8–11) return mock data for the demo. Posts and leads are backed by SQLite.

## Testing the Health Endpoint

```bash
# Without HMAC — rejected (expected)
curl http://localhost:3005/api/admin/health
# → {"error":"Missing required headers...","code":"AUTH_FAILED","requestId":null}

# With a valid HMAC signature
node scripts/test-hydra-health.mjs
# → Status: 200  { status: "ok", version: "1.0.0", uptime: N, database: "ok", ... }
```

## Deploy to Vercel

```bash
vercel deploy --prod
```

Set environment variables in the Vercel dashboard:
- `HYDRA_WEBHOOK_SECRET` (must match Hydra's stored secret for this site)
- `SITE_NAME`
- `SITE_URL`
- `SITE_VERSION`

On Vercel the DB runs in-memory (re-seeds each cold start) — fine for a demo. For a real
site, swap `src/lib/db.ts` for a hosted Postgres/Supabase.

## Connecting to Hydra

1. Deploy this site to Vercel.
2. In the Hydra dashboard, click **Add Website**.
3. URL: your Vercel URL (e.g. `https://forex-demo.vercel.app`).
4. API Key: any 16+ char string (this demo validates HMAC only, not bearer tokens).
5. Webhook Secret: must match `HYDRA_WEBHOOK_SECRET`.
6. Click **Test Connection** — Hydra hits `/api/admin/health` and should succeed.
