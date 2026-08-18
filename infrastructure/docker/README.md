Local infrastructure lives at the repo root so `docker compose up -d` works from the project directory.

Services:

- PostgreSQL 16 with the `pgvector` extension (`pgvector/pgvector:pg16`) on host port **5433**
- Redis 7 on host port **6379**

Application images (API, web, worker) are not containerized in P0. Add Dockerfiles here when deploying.
