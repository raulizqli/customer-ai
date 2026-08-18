# Database

**Engine:** PostgreSQL 16  
**ORM:** Prisma (`packages/database`)  
**Vector:** pgvector image locally; the extension is enabled in MVP-03, not in this migration.

## P0 schema

Identity only, Core-compatible:

- `User` — staff identity (`platformUserId` reserved for Platform Core)
- `Organization` — legal/billing umbrella
- `Tenant` — isolation boundary (`tenantId`)
- `OrganizationMember` — RBAC: OWNER, ADMIN, MANAGER, AGENT, VIEWER

Soft delete: `deletedAt` on User, Organization, Tenant.

Indexes: `organizationId`, `tenantId`, `userId`, `createdAt`, `platformUserId`.

Conversation, agent, knowledge, and usage tables arrive in later slices.
