# 🏛️ KAMP v3 — Korea Archives Management Platform

> Unified analytics dashboard for Korean public records-management institutions.
> 50 institutions · 36 feature tabs · AI analysis at 27 touchpoints · single-command deploy.

**[한국어 README](README.md)** · [Architecture](docs/ARCHITECTURE.md) · [Deploy Guide](docs/DEPLOY.md)

## Quick Start

```bash
npm install && npm run dev        # http://localhost:5173
npm run build && npm run test:e2e # production build + E2E suite
```

## Deploy

| Target | Command |
|---|---|
| Vercel (AI proxy included) | `vercel` + set `ANTHROPIC_API_KEY` env |
| Docker full-stack | `ANTHROPIC_API_KEY=... docker compose up -d` |
| Static / GitHub Pages | `deploy-pages.yml` workflow (auto on push) |
| Offline / air-gapped | open `standalone/kamp-v3-platform.html` |

## Highlights

- **Architecture** — data/util core (54 exports) with ES live-binding theme sync; single-file heritage preserved as a standalone build.
- **Server** — API-key-safe AI proxy (Vercel serverless + Express w/ rate limit & health check), 3-tier endpoint fallback on the client.
- **Quality** — Playwright E2E suite in CI, smoke checks, ErrorBoundary recovery UI, PWA manifest, security headers (CSP, nosniff, frame-deny).

MIT © Kyle — *Soli Deo Gloria*
