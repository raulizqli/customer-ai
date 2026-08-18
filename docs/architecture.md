# Architecture — AI Customer Agent

**Status:** design only. No runtime yet.  
**Date:** 2026-08-16  
**Repo:** `raulizqli/customer-ai` (empty, no commits)  
**Companion:** [ADR-0001](./adr/0001-initial-architecture.md) · [roadmap](./roadmap.md) · [tasks](./tasks.md)

---

## 1. What exists today

This repository contains only git metadata (`origin` → `git@github.com:raulizqli/customer-ai.git`, branch `master`, zero commits). There is no application code, schema, Docker setup, or CI.

The **product is not designed from scratch**. Left Side Platform Core already reserved this product’s role:

| Artifact              | Location                                           | Implication                                                                          |
| --------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Product inventory     | `leftside-ecosystem/docs/ecosystem-analysis.md` §5 | Agent listed as “design only”, not present in workspace                              |
| Target architecture   | `docs/ecosystem-architecture.md`                   | Agent owns conversations; tools call product APIs; never databases                   |
| Conversation contract | `docs/api-contracts/conversations.md`              | Owner = this repo; Core does not store message bodies                                |
| AI Gateway ports      | `platform-core/src/ai/types.ts`                    | `AIProvider`, usage, routing, RAG, observability                                     |
| Events                | `platform-core/src/events/types.ts`                | `conversation.created`, `conversation.message.created`, `conversation.human_handoff` |
| UC1 Toqua widget      | `docs/integration-flows/toqua-ai-agent.md`         | Widget on published sites; Toqua does not implement RAG                              |
| UC2 KalePale tools    | `docs/integration-flows/ai-agent-kalepale.md`      | Availability/create/cancel via partner API + service JWT                             |
| Local ports           | ecosystem architecture §23                         | **3200** UI / **3201** API                                                           |

Sibling products that must not be copied into this repo:

| Product               | Stack                                                             | Relevance                                                       |
| --------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------- |
| **commerce-platform** | pnpm + Turbo, NestJS, Prisma, Next.js storefront                  | Closest greenfield monorepo template                            |
| **mark-e-thing**      | npm workspaces, NestJS clean architecture, Next.js 15, AI factory | Closest AI provider-port pattern; `DEV_USER` is an anti-pattern |
| **toqua**             | Firebase, callables, BYOK AI                                      | Widget host; leads API not implemented                          |
| **kale-pale**         | Express + Firestore, PHI                                          | Appointment SoR; partner API not implemented                    |
| **platform-core**     | TypeScript contracts only                                         | No HTTP server, no database                                     |

**Rule:** keep this git repo independent. Do not merge into a mega-monorepo. Do not share Postgres or Firestore with other products.

---

## 2. Product boundary

This product **owns**:

- Agent configuration and versions
- Conversations, messages, human handoff
- Channel accounts and webhook ingress
- Knowledge bases, chunks, embeddings
- Short-term and long-term memory
- Operational CRM of the inbox (contacts, leads, pipelines) for tenants that do not use another product as SoR
- Internal calendar adapter for tenants without KalePale
- AI usage records for this product
- Unified Inbox, Agent Playground, analytics of conversations

This product **does not own**:

- Platform User / Organization / Tenant of record (Core, when it exists)
- Cross-product Customer Identity (Core)
- KalePale appointments, patients, clinical records
- Toqua websites, CMS, billing accounts
- Marketing campaigns
- Commerce catalog / checkout

Tools are the only way the Agent touches another product.

```text
Channel adapter
      ↓
InboundMessage (normalized)
      ↓
Conversation + Contact resolve
      ↓
Agent Runtime
      ↓
Context + Memory + RAG + Tools
      ↓
LLMProvider (not OpenAI/Gemini SDKs)
      ↓
OutboundMessage
      ↓
Channel adapter
```

The Agent Runtime must not import WhatsApp, Instagram, Meta, OpenAI, or Gemini SDKs.

---

## 3. Layering

```text
apps/web          Presentation (dashboard)
apps/api          Application + HTTP + webhooks
apps/worker       Background jobs

packages/agent    Domain: Agent Runtime
packages/ai       Infrastructure: LLM / embeddings
packages/channels Infrastructure: channel adapters
packages/knowledge Domain + infra: parse → chunk → embed → retrieve
packages/database Infrastructure: Prisma
packages/types    Shared contracts
packages/shared   Errors, logging, tenant context
packages/ui       Presentational components
packages/config   Tooling presets
```

NestJS modules inside `apps/api` compose these packages. Domain rules live in packages or in application use-cases, not in controllers and not in React.

---

## 4. Runtime topology

```text
Browser (dashboard :3200)
        │  session cookie / Bearer
        ▼
   NestJS API :3201
        │
        ├── PostgreSQL + pgvector
        ├── Redis (BullMQ)
        └── LLM providers (server-side keys)

Meta / WhatsApp Cloud API
        │  signed webhooks
        ▼
   NestJS /webhooks/*  →  queue  →  worker  →  Agent Runtime  →  channel.send
```

MVP is a **modular monolith**: one API process, one worker process, one database. Extract services only when a module needs independent scale (embeddings, outbound retries).

---

## 5. Proposed monorepo

```text
customer-ai/
├── apps/
│   ├── web/                 Next.js 15 App Router, Tailwind, shadcn, TanStack Query
│   ├── api/                 NestJS modular monolith
│   └── worker/              BullMQ processors
├── packages/
│   ├── ai/                  LLMProvider, EmbeddingProvider, OpenAI, Gemini, Mock
│   ├── agent/               Agent Runtime, tool registry, memory, hallucination policy
│   ├── channels/            ChannelAdapter, WhatsApp, Instagram, Messenger, Web
│   ├── knowledge/           parsers, chunker, retriever (api + worker)
│   ├── database/            Prisma schema, client, migrations
│   ├── types/               DTOs aligned with platform-core shapes
│   ├── shared/              PlatformError, observability, TenantContext
│   ├── ui/                  shadcn primitives
│   └── config/              ESLint, TypeScript, Prettier, Tailwind
├── infrastructure/
│   ├── docker/              Postgres (pgvector), Redis, API, worker, web
│   └── ci/                  lint, typecheck, test, migrate dry-run
└── docs/
```

**Why these packages and not `crm` / `calendar` as packages on day one**

CRM and calendar persistence are used primarily by the API. They start as Nest modules behind ports (`CRMProvider`, `CalendarProvider`) in `packages/types` or `packages/shared`. Extract a package when the worker or a second app needs the same code.

**Why `knowledge` is a package**

Document processing runs in the worker; retrieval runs in the Agent Runtime during a conversation. Both must share chunking and vector-store ports.

**Package names:** `@customer-ai/*` (matches the git repo). Service name in logs/events: `ai-agent`.

**Toolchain (aligned with commerce-platform, not MarkeThing’s npm):**

- pnpm workspaces + Turborepo
- Node.js 20+
- TypeScript strict
- Vitest (unit/integration) — faster than Jest; KalePale/MarkeThing already use it
- Playwright later for E2E of Inbox + Playground

---

## 6. NestJS modules (API)

| Module          | Responsibility                                        |
| --------------- | ----------------------------------------------------- |
| `health`        | Liveness / readiness                                  |
| `auth`          | Sessions, OAuth stubs, membership load                |
| `tenancy`       | Derive `TenantContext`; never trust client `tenantId` |
| `rbac`          | OWNER / ADMIN / MANAGER / AGENT / VIEWER              |
| `agents`        | Agent, versions, publish, rollback                    |
| `conversations` | Inbox, messages, assignment, status                   |
| `channels`      | Channel accounts, webhook verify, ingress enqueue     |
| `knowledge`     | KB CRUD; enqueue indexing jobs                        |
| `crm`           | Contacts, leads, pipelines                            |
| `calendar`      | Internal availability + appointments                  |
| `tools`         | Tool catalog per agent version                        |
| `handoff`       | Pause AI, assign human, resume                        |
| `usage`         | Token/cost records                                    |
| `analytics`     | Aggregates (read models, filled by worker)            |
| `audit`         | AuditLog writes                                       |
| `integrations`  | Outbound product clients (KalePale, Toqua, Core)      |

Webhooks are thin: verify signature → persist raw event (idempotent) → enqueue. Agent execution is not in the HTTP request path for Meta (timeouts). Playground may call the runtime in-process for latency, with the same use-case as the worker.

---

## 7. Core entities (Prisma, first cut)

Isolation column: **`tenantId`** on every tenant-owned table. `organizationId` is denormalized where listing across tenants of one org is required (usage, billing later). Soft delete (`deletedAt`) on Agent, KnowledgeDocument, Contact, Lead, ChannelAccount.

```text
User
Organization
Tenant
OrganizationMember          (user ↔ org; optional tenantId; role)

Agent
AgentVersion                (DRAFT | TESTING | PUBLISHED)
AgentConfiguration          (snapshot on version)

Conversation
Message
ConversationParticipant
HumanHandoff

Contact                     (inbox CRM; link platformCustomerId)
Lead
Pipeline
PipelineStage

Channel
ChannelAccount              (encrypted credentials)

KnowledgeBase
KnowledgeDocument
KnowledgeChunk
KnowledgeEmbedding          (pgvector)

ToolDefinition
AgentTool                   (enabled tools per version)

Calendar
Availability
Appointment                 (internal SoR; unused when KalePale integration is active)

UsageRecord
AIRequest
TokenUsage
ToolExecutionLog

Notification
AuditLog
```

Indexes: `tenantId`, `conversationId`, `contactId`, `externalId` (channel message ids), `createdAt`, `status`. Unique `(tenantId, channel, externalConversationId)` for conversation upsert.

---

## 8. AI Agent Runtime

Package `@customer-ai/agent` exposes something equivalent to:

```typescript
interface AgentRuntime {
  handle(input: AgentTurnInput): Promise<AgentTurnResult>;
}
```

Pipeline:

```text
Input
 → load conversation + contact + agent published version
 → short-term memory (recent messages)
 → long-term memory (allowed contact facts)
 → knowledge retrieval (tenant-scoped)
 → tool discovery (enabled + authorized)
 → LLM generate (may request tool calls)
 → validate tool args (Zod)
 → authorize tool (RBAC + integration capabilities)
 → execute tool
 → LLM continue
 → persist messages + usage + tool logs
 → response
```

Hallucination policy for business facts, in order:

1. Tool results
2. Knowledge Base chunks
3. Conversation context
4. Agent configuration
5. Model general knowledge (never for prices, hours, policies, inventory)

If 1–4 are insufficient: say so; optionally create a lead or handoff. Never invent slots — availability always comes from `CalendarProvider`.

---

## 9. LLM abstraction

`packages/ai` implements ports compatible with `platform-core` `AIProvider`, plus the richer surface required by tool calling:

```typescript
interface LLMProvider {
  generateResponse(input: LLMRequest): Promise<LLMResponse>;
  streamResponse(input: LLMRequest): AsyncIterable<LLMChunk>;
  countTokens(input: LLMRequest): Promise<number>;
}

interface EmbeddingProvider {
  embed(input: EmbedRequest): Promise<number[]>;
  embedMany(input: EmbedManyRequest): Promise<number[][]>;
}
```

Initial implementations: `OpenAIProvider`, `GeminiProvider`, `MockProvider` (local/dev/tests). Business modules import only the interfaces.

Agent configuration stores `provider`, `model`, `temperature`, `maxTokens`, `systemPrompt`, `responseStyle`, `language`. Routing/fallback/cost caps are designed but not required for MVP-02 beyond a single provider + mock.

**Do not** import `@leftside/platform-core` until that package is published or given a git remote. Duplicate the _shape_ in `@customer-ai/types` and document the mapping (see ADR-0001).

---

## 10. Channels

```typescript
interface ChannelAdapter {
  readonly channel: ChannelType;
  validateWebhook(payload: unknown, headers: Record<string, string>): boolean;
  receiveMessage(payload: unknown): Promise<InboundMessage | InboundMessage[] | StatusUpdate>;
  sendMessage(message: OutboundMessage): Promise<SendResult>;
}
```

Normalized inbound:

```typescript
interface InboundMessage {
  channel: 'whatsapp' | 'instagram' | 'messenger' | 'web';
  externalMessageId: string;
  externalConversationId: string;
  sender: { externalId: string; displayName?: string };
  content: { type: 'text' | 'image' | 'audio' | 'document' | 'unsupported'; text?: string };
  attachments: Attachment[];
  timestamp: string;
}
```

MVP-05 implements WhatsApp Cloud API for real. Instagram and Messenger adapters exist as typed stubs (validate + map) so the core never special-cases Meta. Web channel powers Playground and the future Toqua widget.

Credentials live in `ChannelAccount` encrypted at rest (app-level encryption key from env). Never in source, never in `NEXT_PUBLIC_*`.

---

## 11. Tools

Registry in `@customer-ai/agent`. Each tool: `name`, `description`, Zod `inputSchema`, `permissions`, `handler`.

MVP-04:

| Tool                                                                                          | Default SoR                                                               |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `search_knowledge`                                                                            | this product RAG                                                          |
| `get_business_information`                                                                    | agent config + KB                                                         |
| `create_lead` / `update_contact` / `get_customer`                                             | this product CRM; later Toqua/Core                                        |
| `handoff_to_human`                                                                            | this product                                                              |
| `check_availability` / `create_appointment` / `cancel_appointment` / `reschedule_appointment` | internal calendar, **or** KalePale partner API when integration is active |

LLM cannot execute arbitrary code. `tenantId` is injected from `TenantContext`, never from model args.

---

## 12. Security and observability

- Authn → membership → derive tenant → authz → Zod validate
- Rate limit public webhooks and playground
- HMAC + timestamp window for Meta and future platform webhooks
- Structured logs: `requestId`, `correlationId`, `organizationId`, `tenantId`, `conversationId`, `agentId`, `messageId`
- Error codes: Core set (`AUTH_REQUIRED`, `FORBIDDEN`, `VALIDATION_ERROR`, `RATE_LIMITED`, `RESOURCE_NOT_FOUND`, `EXTERNAL_SERVICE_ERROR`) plus product (`PROVIDER_ERROR`, `TOOL_ERROR`, `CHANNEL_ERROR`, `INTEGRATION_ERROR`, `INTERNAL_ERROR`)
- Do not log message bodies by default in production; Playground traces are admin-only

---

## 13. Frontend information architecture

Dashboard sections (MVP scope in bold):

**Dashboard · Inbox · Contacts · Leads · AI Agents (incl. Playground) · Knowledge Base · Channels · Analytics · Settings · Team**

Post-MVP UI: Pipeline, Calendar, Billing, Instagram/Facebook connect.

UX constraint: operators should not need to know what an embedding or a webhook is. Playground traces (chunks, tools, tokens, latency) are behind an optional debug panel.

---

## 14. Definition of Done (product)

A vertical slice is done when it is implemented, validated, authorized, tenant-scoped, tested, logged where needed, documented, lint-clean, and runnable locally without secrets in git.
