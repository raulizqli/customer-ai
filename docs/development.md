# Development

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io) 10+
- Docker (Postgres + Redis)

## First run

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp apps/worker/.env.example apps/worker/.env
cp packages/database/.env.example packages/database/.env

pnpm install
pnpm db:generate
docker compose up -d   # or: docker-compose up -d
pnpm db:migrate
pnpm dev
```

| Process    | URL                               |
| ---------- | --------------------------------- |
| Web        | http://localhost:3200             |
| API health | http://localhost:3201/health      |
| Worker     | BullMQ `ping` queue (needs Redis) |

`pnpm dev` starts web, API, worker, and TypeScript watch on shared packages.

## Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm format
pnpm build
```

Filter a single app:

```bash
pnpm --filter @customer-ai/web dev
pnpm --filter @customer-ai/api dev
pnpm --filter @customer-ai/worker dev
```

## Database

- Host port **5433** (avoids commerce-platform on 5432)
- Image: `pgvector/pgvector:pg16` (extension unused until MVP-03)
- Schema: identity only (`User`, `Organization`, `Tenant`, `OrganizationMember`)

Prisma lives in `packages/database`. Migrations are applied with `pnpm db:migrate`.

## Ports

Do not bind 3000/3001 — those collide with KalePale, MarkeThing, and Commerce. This product uses **3200 / 3201** as reserved in the ecosystem architecture.

## TypeScript in the editor

This repo pins the workspace TypeScript SDK in `.vscode/settings.json`. If the status bar still shows a newer bundled version and `tsconfig` looks broken, choose **Use Workspace Version**.

Never commit `.env`. Never put API keys or Meta tokens in `NEXT_PUBLIC_*`.
