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

## Deploy (Google Cloud — Compute Engine VM + Docker)

This repo’s default remote is **[bond0060/copyquatr](https://github.com/bond0060/copyquatr)**.

### 1) Create the VM (GCP Console)

1. **Compute Engine → VM instances → Create instance**（Ubuntu 22.04 LTS 即可）。  
2. 防火墙：在 VPC 防火墙或实例的 **网络标记** 上放行 **TCP 80**（若改用 `HOST_PORT=8080` 则放行 8080）。  
3. 记下 **外部 IP**。

### 2) SSH 上机器后执行（推荐：仓库内脚本）

```bash
sudo apt-get update && sudo apt-get install -y git
git clone https://github.com/bond0060/copyquatr.git
cd copyquatr
bash deploy/gce-first-install.sh
```

脚本会安装 Docker（若缺失）、`docker build`（构建里会跑 `npm run sync:next-events`）、并用 `serve -s` 在容器 **8080** 对外映射到宿主 **`HOST_PORT`（默认 80）**。

浏览器访问：`http://<外部IP>/`

### 3) 以后更新版本

```bash
cd copyquatr   # 与 git clone 后的目录一致
bash deploy/gce-update.sh
```

### 环境变量（可选）

| 变量 | 默认 | 说明 |
|------|------|------|
| `HOST_PORT` | `80` | 宿主机端口 |
| `IMAGE` | `copyquartr` | 镜像名 |
| `CONTAINER` | `copyquartr-web` | 容器名 |

示例：`HOST_PORT=8080 bash deploy/gce-first-install.sh`

- SPA 路由由 [`serve -s`](https://github.com/vercel/serve) 处理（刷新子路径可用）。
- Docker 构建阶段会执行 `npm run sync:next-events`，`next-events.json` 与构建时网络一致。

### HTTPS (recommended before sharing widely)

Use **Google Cloud Load Balancer + managed cert**, or put the VM behind **Cloudflare** “orange cloud” + SSL, or install **Caddy** on the host. Not included in-repo; pick one stack you already use.

### Cloud Run (optional)

The same Dockerfile listens on **`PORT`** (default `8080`). Deploy with Cloud Run’s container port set to that value, or pass `--port 8080` to match.

## Security note

This MVP has **no accounts / no auth**. Only share with people you trust, or put it behind VPN / basic auth at the edge.
