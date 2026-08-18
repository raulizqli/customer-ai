# AI Customer Agent

Plataforma SaaS para que empresas creen agentes de IA que atienden clientes, capturan leads, consultan conocimiento del negocio, ejecutan tools, agendan citas y transfieren conversaciones a humanos.

**Estado actual:** P0 scaffold. Monorepo instalable con health check. Sin autenticación ni Agent Runtime todavía.

No es un chatbot monolítico. El Agent Runtime será independiente del canal y del proveedor de LLM.

## Local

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

| Superficie             | Puerto                                                       |
| ---------------------- | ------------------------------------------------------------ |
| Dashboard (`apps/web`) | [http://localhost:3200](http://localhost:3200)               |
| API (`apps/api`)       | [http://localhost:3201/health](http://localhost:3201/health) |
| Worker                 | interno (cola `ping`)                                        |

Requisitos: Node.js 20+, pnpm 10+, Docker.

## Monorepo

```text
apps/web | api | worker
packages/ai* | agent* | channels* | knowledge* | database | types | shared | ui | config
```

\* Packages de dominio se agregan en MVP-02+. P0 incluye `database`, `types`, `shared`, `ui`, `config`.

## Documentación

- [Desarrollo](docs/development.md)
- [Arquitectura](docs/architecture.md)
- [ADR inicial](docs/adr/0001-initial-architecture.md)
- [Roadmap](docs/roadmap.md)
- [Tareas](docs/tasks.md)

## Principio

```text
Business → AI Agent → Knowledge + Memory + Tools → CRM + Calendar → Channels → Customer
```

El LLM nunca habla con una base de datos. Las tools llaman APIs con tenant y capabilities derivados en servidor.
