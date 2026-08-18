# ADR-0001 — Initial architecture for AI Customer Agent

**Status:** accepted for MVP planning (implementation not started)  
**Date:** 2026-08-16  
**Deciders:** architecture analysis of empty `customer-ai` repo + Left Side ecosystem docs

This record bundles the decisions that must be true before writing application code. Open items that still need a human choice are listed in [open-decisions.md](../open-decisions.md).

---

## Context

The git repository is empty. The master product brief describes a full SaaS (auth, agents, RAG, tools, WhatsApp, inbox, CRM, analytics). The Left Side ecosystem already assigned this product a narrower **data ownership** and reserved ports, conversation events, and integration flows with Toqua and KalePale.

Two failure modes to avoid:

1. Building a standalone chatbot that cannot join Customer Identity or call KalePale without a rewrite.
2. Waiting for Platform Core’s runtime (it does not exist yet) and shipping nothing.

---

## Decision 1 — Independent product repo, modular monolith

**Decision:** Keep `customer-ai` as its own git repository. Implement a pnpm + Turborepo modular monolith (`web` + `api` + `worker`), one PostgreSQL database.

**Why:** Ecosystem ADR already rejected a mega-monorepo. Commerce Platform is the template for a new TS product. A single API process is enough until embeddings or Meta retries need independent scale.

**Consequences:** Own `DATABASE_URL`, own migrations, own deploy. Interop via HTTP/events, never shared tables.

---

## Decision 2 — Tenant isolation key is `tenantId`, not only `organizationId`

**Decision:** Model **Organization** (billing/legal umbrella) and **Tenant** (data isolation boundary) from day one. Creating an organization creates a default tenant (1:1). Every tenant-owned row has `tenantId`. Product RBAC (OWNER…VIEWER) is membership inside this product.

**Why:** Platform Core uses this split (Toqua billing account vs KalePale company). Using only `organizationId` as the isolation key would force a breaking migration when a clinic and a marketing brand share one legal entity.

**Consequences:** Auth context always includes `{ organizationId, tenantId, userId, roles }`. Frontend never supplies a tenant id that the server has not already bound from the session.

---

## Decision 3 — Local identity in MVP, Core-compatible shapes

**Decision:** Implement email/password (+ session) inside this product for MVP-01. Persist `User`, `Organization`, `Tenant`, `OrganizationMember` with fields compatible with `platform-core` identity/tenant types. Add nullable `platformUserId` / `externalIds` now.

**Do not** use MarkeThing’s `DEV_USER`. **Do not** create a third Firebase project. **Do not** block MVP on a Core identity service that has no runtime.

**Why:** The dashboard must be usable locally. Federation (Core session, Firebase link records) is a later adapter behind `IdentityProvider`.

**Consequences:** When Core ships, we map rather than rewrite the data model. In-product roles stay here; Core membership describes cross-product capabilities.

---

## Decision 4 — Dual CRM / calendar SoR behind ports

**Decision:** This product has an operational CRM (inbox contacts/leads) and an internal `CalendarProvider`. Tools select the adapter from the Integration Registry:

- No partner integration → internal CRM/calendar.
- KalePale grant active → appointments tools call KalePale `/api/v1/*` with a service JWT. Never PHI.
- Toqua grant active → optional `leads.create` to Toqua; inbox lead still stored here unless explicitly configured otherwise.

**Why:** The SaaS must work for a tenant that is not a Left Side clinic. The first ecosystem use case must not invent a second appointment database as source of truth for KalePale tenants.

**Consequences:** Agent Runtime depends on `CalendarProvider` / `CRMProvider` interfaces, not Prisma models and not KalePale types.

---

## Decision 5 — LLM and channels are adapters; Mock is a first-class provider

**Decision:** Agent Runtime talks only to `LLMProvider`, `EmbeddingProvider`, `VectorStore`, `ChannelAdapter`. OpenAI and Gemini SDKs live in `packages/ai`. Meta SDKs live in `packages/channels`. A `MockProvider` is required for tests and local Playground without API keys.

**Why:** Matches the brief and `platform-core` AI Gateway. MarkeThing’s factory is the pattern to follow, not to import.

**Consequences:** New providers (Anthropic, Groq) and vector stores (Pinecone, Qdrant) are new adapter classes. pgvector is the MVP `VectorStore`.

---

## Decision 6 — Agent execution is asynchronous on channels, synchronous in Playground

**Decision:** Meta/WhatsApp webhooks verify, persist, enqueue, return 200 quickly. The worker runs Agent Runtime and sends the reply. The Agent Playground may run the same use-case synchronously (with timeout) so the admin sees traces.

**Why:** Meta retries on slow webhooks. Playground UX needs a request/response. Sharing one use-case prevents drift.

---

## Decision 7 — Conversation contract and events

**Decision:** Public/partner conversation API follows `docs/api-contracts/conversations.md` with `/api/v1/` prefix. Inbox statuses in the product may be richer (`OPEN`, `PENDING`, `RESOLVED`, `CLOSED`, `HUMAN_HANDOFF`) and map to the contract’s `open | waiting_human | closed` on external events.

Outbound events (when a bus exists): `conversation.created`, `conversation.message.created` (no full transcript to other products), `conversation.human_handoff`.

Until Pub/Sub exists, publish via an in-process `EventPublisher` (log + optional webhook). Same envelope as Core (`id`, `type`, `version`, `tenantId`, `timestamp`, `source`, `data`, `correlationId`).

---

## Decision 8 — Error and observability vocabulary

**Decision:** HTTP errors use Core codes where they apply, plus product codes `PROVIDER_ERROR`, `TOOL_ERROR`, `CHANNEL_ERROR`, `INTEGRATION_ERROR`, `INTERNAL_ERROR`. Logs carry `requestId` + `correlationId` + tenant/conversation/agent ids. Service name: `ai-agent`.

---

## Decision 9 — Documentation and secrets

**Decision:** `.env.example` only. No real keys. Dashboard never receives provider or Meta secrets (`NEXT_PUBLIC_*` is only public API URL and widget public key).

---

## Alternatives considered

| Alternative                                          | Rejected because                                                           |
| ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Wait for Platform Core runtime before any Agent code | Core has types only; blocks all MVP slices                                 |
| Firebase Auth like Toqua/KalePale                    | Third identity island; ecosystem prefers Core-issued sessions              |
| NestJS microservices from day one                    | Operational cost; no scale evidence                                        |
| Store conversations in Core                          | Explicitly forbidden; Agent owns message bodies                            |
| Agent reads KalePale Firestore                       | Forbidden; PHI + no API boundary                                           |
| Copy MarkeThing AI factory into this repo as-is      | Different domain (content vs tools/RAG); extract later into `@leftside/ai` |
| Isolation only on `organizationId`                   | Conflicts with Core Tenant model                                           |

---

## Follow-ups

- Publish or git-remote `platform-core` so this repo can depend on `@leftside/platform-core` instead of duplicated types.
- KalePale partner `/api/v1` and Toqua leads API are **external** dependencies of MVP-05/widget, not this repo’s work.
- Choose auth library and Meta WABA model ([open-decisions.md](../open-decisions.md)).
