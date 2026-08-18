# CI

GitHub Actions runs from [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (the path GitHub requires).

The workflow installs with pnpm, generates the Prisma client, then runs lint, typecheck, tests, Prettier check, and build. It does not need Postgres or Redis: P0 tests do not hit those services.
