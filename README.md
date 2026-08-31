# Buwan ng Wika Photo Drop

A mobile-first "digital photo drop" for a Buwan ng Wika celebration: attendees
scan a QR code, upload photos with no account required, and browse a shared
community gallery. Includes a lightweight admin dashboard for moderation.

**Stack:** React + TypeScript + Tailwind CSS + Vite (frontend), a Cloudflare
Worker with Hono (API), Cloudflare R2 (photo storage), and Cloudflare D1
(metadata database). Frontend and API are served from the **same Worker** —
one deploy, one domain, no CORS to configure for normal use.

## How it fits together

```
Browser ──▶ Cloudflare Worker (Hono, src/index.ts)
              ├─ /api/*        → routes in worker/src/routes/
              │                   ├─ upload.ts   (validate + store to R2/D1)
              │                   ├─ photos.ts   (public gallery + image serving)
              │                   └─ admin.ts    (login + moderation, token-gated)
              └─ everything else → static assets (the built dist/ folder)
```

Photos never touch the browser's Cloudflare credentials — the Worker holds
the R2 and D1 bindings, and the browser only ever talks to `/api/*` over
plain HTTPS. Nothing in the frontend bundle can reach R2 or D1 directly.

Each uploaded photo is resized **in the browser** (via `<canvas>`) into a
thumbnail (~480px) and a capped "full" version (~2200px) before upload —
see `src/lib/image.ts`. This keeps the gallery fast without needing a paid
image-processing service, and it's why there's no server-side resizing step.

## Prerequisites

- Node.js 20+
- A Cloudflare account (the free Workers plan is enough to run this; a few
  optional features need a paid plan — noted below)
- The [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) —
  installed automatically as a dev dependency of `worker/`, no global install
  needed. Run it with `npx wrangler ...` from inside `worker/`, or via the
  `npm run` scripts described below.

## Project layout

```
.
├── src/                 # React frontend (pages, components, features)
├── public/              # Static files copied as-is (favicon, etc.)
├── index.html, vite.config.ts, tailwind (via @tailwindcss/vite)
├── worker/              # Cloudflare Worker (API + serves the built frontend)
│   ├── src/
│   │   ├── index.ts     # Hono app, route wiring, SPA asset fallback
│   │   ├── routes/      # upload.ts, photos.ts, admin.ts
│   │   └── lib/         # validation, auth, rate limiting, D1 queries
│   ├── schema.sql       # D1 table + indexes
│   └── wrangler.toml    # Bindings: ASSETS, R2 bucket, D1 database, vars
└── dist/                # Build output the Worker serves (generated)
```

## 1. Install dependencies

```bash
npm install
cd worker && npm install && cd ..
```

## 2. Cloudflare setup (R2 + D1)

You only need to do this once per Cloudflare account/environment.

```bash
cd worker

# Create the R2 bucket that will hold uploaded photos.
npx wrangler r2 bucket create photo-drop-photos

# Create the D1 database that holds photo metadata (contributor name,
# timestamps, file keys, etc).
npx wrangler d1 create photo-drop-db
```

The `d1 create` command prints a `database_id` — copy it into
`worker/wrangler.toml`, replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`. If you
named your bucket or database something other than the defaults above,
update `bucket_name` / `database_name` in `wrangler.toml` to match.

Then apply the schema:

```bash
# Local (for `wrangler dev`):
npm run db:migrate:local

# Production database:
npm run db:migrate:remote
```

### R2 CORS

Because the frontend and API share one Worker/domain, the browser never
makes a cross-origin request to R2 directly — the Worker streams images
through `/api/image/:id/:variant` — so **no R2 bucket CORS configuration is
required** for the default setup in this repo. Only add R2 CORS rules if you
later change the architecture to fetch objects from R2 directly from the
browser.

## 3. Configure secrets

Admin login and the abuse rate-limit fallback need a few secrets. For local
development, copy the example file:

```bash
cd worker
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` and set a real `ADMIN_PASSWORD` and a long random
`ADMIN_SESSION_SECRET` (e.g. `openssl rand -base64 48`). `.dev.vars` is
gitignored and only used by `wrangler dev` — never deployed.

For production, set the same secrets on Cloudflare instead:

```bash
cd worker
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_SESSION_SECRET
npx wrangler secret put IP_HASH_SALT   # optional, any random string
```

Non-secret configuration (max upload size, contributor-name length, allowed
CORS origin, and the optional native rate-limit binding) lives directly in
`worker/wrangler.toml` under `[vars]` and `[[ratelimits]]` — edit those
values directly rather than using secrets, since they aren't sensitive.

> **Rate limiting:** the `[[ratelimits]]` binding in `wrangler.toml` uses
> Cloudflare's native Rate Limiting API. If it causes issues on your
> account/plan, delete that block from `wrangler.toml` — `/api/upload`
> automatically falls back to counting recent uploads per hashed IP in D1
> (see `worker/src/lib/ratelimit.ts`), so uploads stay protected either way.

## 4. Local development

Two terminals:

```bash
# Terminal 1 — the Worker (API + D1 + R2, all simulated locally)
cd worker
npm run dev          # wrangler dev on http://localhost:8787

# Terminal 2 — the frontend with hot reload
npm run dev          # vite on http://localhost:5173
```

Vite's dev server proxies `/api/*` to `http://localhost:8787` (see
`vite.config.ts`), so open **http://localhost:5173** and the app behaves
exactly like production, with instant frontend hot-reload against the real
local Worker/D1/R2 simulation.

To test the *exact* production artifact (frontend built + served by the
Worker, no proxy involved):

```bash
npm run build          # builds the frontend into dist/
cd worker && npm run dev   # serves dist/ + the API together on :8787
```

Local D1 and R2 data live under `worker/.wrangler/` and persist between
`wrangler dev` runs until you delete that folder.

## 5. Environment variables reference

**Frontend** (`.env.local`, optional — see `.env.example`): event branding
copy (name, org, headline, tagline) and client-side upload-limit hints.
These are baked into the static build and are not secrets.

**Worker** (`worker/wrangler.toml` `[vars]`, not secret):

| Variable | Purpose |
|---|---|
| `MAX_UPLOAD_BYTES` | Max size in bytes for the "full" image variant (default 20MB) |
| `MAX_CONTRIBUTOR_NAME_LENGTH` | Max chars kept from the optional name field |
| `ALLOWED_ORIGIN` | CORS origin for `/api/*` (`*` is fine for the default same-Worker setup) |

**Worker secrets** (`wrangler secret put`, never in `wrangler.toml`):

| Secret | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Password organizers type into `/admin` |
| `ADMIN_SESSION_SECRET` | Signs admin session tokens (HMAC) |
| `IP_HASH_SALT` | Optional salt for hashed uploader IPs (rate-limit fallback only) |

## 6. Deploying to production

```bash
npm run build                 # build the frontend into dist/
cd worker
npx wrangler d1 execute photo-drop-db --remote --file=./schema.sql   # first deploy only
npm run deploy                 # wrangler deploy
```

This publishes to your `*.workers.dev` subdomain by default. Visit the URL
Wrangler prints to confirm the site, upload flow, gallery, and `/admin`
all work in production.

## 7. Connecting your own domain

1. In the Cloudflare dashboard, add your domain to your account (or use one
   already on Cloudflare).
2. Go to **Workers & Pages → photo-drop → Settings → Domains & Routes** and
   add a **Custom Domain**, e.g. `photos.example.com`.
3. Cloudflare provisions the DNS record and TLS certificate automatically.
4. If you rely on it anywhere, update `ALLOWED_ORIGIN` in `wrangler.toml` to
   your final domain and redeploy (`npm run deploy`).

## 8. Generating the event QR code

Once your public URL is live (either the `*.workers.dev` one or your custom
domain), point any QR generator at it — for example the free
[qr-code-generator.com](https://www.qr-code-generator.com/) or the `qrencode`
CLI:

```bash
qrencode -o qr-photo-drop.png -s 10 "https://photos.example.com"
```

Point it at the bare root URL — the root path **is** the upload page itself
(there's no separate landing page), so scanning the code drops people
straight into the photo picker. Print the PNG and display it around the
event.

## Security notes

- File type is verified by inspecting the actual bytes (JPEG/PNG/WEBP magic
  numbers) — a renamed or relabeled non-image file is rejected regardless of
  its claimed `Content-Type`.
- Storage keys are always server-generated UUIDs (`photos/{id}/full.jpg`)
  — user-supplied filenames are never used in a storage path, which rules
  out directory traversal.
- Contributor names are stripped of control characters and angle brackets
  and capped in length before being stored.
- `/api/admin/*` requires a signed, time-limited bearer token obtained from
  `/api/admin/login`; there is no admin link anywhere in the public UI.
- Uploads are rate-limited per IP (native Cloudflare Rate Limiting when
  configured, D1-based fallback otherwise).
