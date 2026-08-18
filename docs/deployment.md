# Deployment

P0 does not ship production images yet.

Intended shape:

- `apps/web` — Next.js (port 3200 in local; platform hosting later)
- `apps/api` — NestJS (port 3201)
- `apps/worker` — BullMQ worker
- PostgreSQL 16 with pgvector
- Redis 7

CI (lint, typecheck, test, format, build) runs on GitHub Actions. See `infrastructure/ci/README.md`.

When adding environments, use separate values for `DATABASE_URL`, `DIRECT_URL`, and `REDIS_URL`. Do not reuse local defaults.
