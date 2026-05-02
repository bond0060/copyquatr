# CopyQuartr (MVP)

Quartr-style **dark UI** prototype: follow tickers, **calendar**, **next events** sync, **IR / official link-out**, demo company catalog, optional Tencent PDF text ingest.

## Repo layout

| Path | Role |
|------|------|
| `src/pages/` | `HomePage`, `CompanyPage` |
| `src/components/` | UI pieces (`BottomNav`, `WatchlistNextEventsPanel`, `TencentOfficialIngestPanel`, …) |
| `src/data/catalog.ts` | Demo companies + `events` / `documents` + `irUrl` |
| `src/services/nextEvents.ts` | Loads `public/ingest/next-events.json` |
| `scripts/sync-next-events.mjs` | Builds next-events feed (network in Docker build) |
| `scripts/ingest-tencent-earnings.mjs` | PDF → text under `public/ingest/` |
| `public/ingest/` | Static JSON/text shipped with the app |

## Scripts

```bash
npm install
npm run dev                 # local dev
npm run sync:next-events    # refresh public/ingest/next-events.json
npm run ingest:tencent      # optional: PDF extract for Tencent panel
npm run build               # production bundle → dist/
npm run docker:build        # local Docker image (requires Docker)
```

## GitHub

From the project root (first time):

```bash
git init
git branch -M main
git add -A
git commit -m "chore: CopyQuartr MVP"
```

Create an **empty** repo on GitHub, then:

```bash
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Use SSH if you prefer: `git@github.com:<you>/<repo>.git`

## Deploy (Google Cloud — generic VM + Docker)

On a **Compute Engine** VM (Ubuntu example) with Docker installed:

```bash
sudo apt update && sudo apt install -y git docker.io
sudo usermod -aG docker $USER   # re-login after this
git clone https://github.com/<you>/<repo>.git && cd <repo>
docker build -t copyquartr .
docker run -d --name copyquartr --restart unless-stopped -p 80:8080 copyquartr
```

Open **VPC firewall** for `tcp:80` (or use the port you map). Friends visit `http://<VM_EXTERNAL_IP>/`.

- SPA routing is handled by [`serve -s`](https://github.com/vercel/serve) (client-side routes work on refresh).
- Image build runs `npm run sync:next-events` so `next-events.json` is fresh at build time.

### HTTPS (recommended before sharing widely)

Use **Google Cloud Load Balancer + managed cert**, or put the VM behind **Cloudflare** “orange cloud” + SSL, or install **Caddy** on the host. Not included in-repo; pick one stack you already use.

### Cloud Run (optional)

The same Dockerfile listens on **`PORT`** (default `8080`). Deploy with Cloud Run’s container port set to that value, or pass `--port 8080` to match.

## Security note

This MVP has **no accounts / no auth**. Only share with people you trust, or put it behind VPN / basic auth at the edge.
