# Technical roadmap

Work in **vertical slices**. Each slice is usable locally before the next starts. Do not implement Instagram, Facebook, billing, or KalePale adapters until the listed MVP slice is done — except for keeping ports/stubs so the core stays channel- and provider-agnostic.

External blockers (other repos) are called out; they are not this repo’s implementation work.

```text
Scaffold
  → MVP-01 Auth + Org + Tenant
  → MVP-02 Agent + LLM + Playground
  → MVP-03 Knowledge + RAG
  → MVP-04 Tools (KB, CRM, handoff)
  → MVP-05 WhatsApp
  → MVP-06 Unified Inbox
  → MVP-07 CRM UI
  → MVP-08 Analytics
```

Inbox (06) can start in parallel with WhatsApp (05) as soon as Conversation/Message exist (they appear in 02). Prefer a **web channel conversation** in Playground before Meta.

---

## Phase 0 — Scaffold (this repo)

Monorepo, Docker Compose (Postgres+pgvector, Redis), Nest health, Next shell, Prisma baseline, lint/test/typecheck CI, `.env.example`, package ports.

**Exit:** `pnpm dev` shows web :3200 and API :3201 `/health`. No business features.

---

## MVP-01 — Authentication + Organizations

- Email/password register/login/logout
- Organization + default Tenant
- Membership + RBAC guards
- Audit log for authz failures and member changes
- TenantContext middleware

**Exit:** A user can sign up, land in an empty dashboard scoped to their tenant, and cannot read another tenant’s ids by URL guessing.

---

## MVP-02 — AI Agent + Playground

- Agent + AgentVersion (Draft → Testing → Published) + rollback
- Configuration: provider, model, temperature, maxTokens, systemPrompt, language
- `LLMProvider` OpenAI / Gemini / Mock
- Conversation + Message on channel `web`
- Agent Runtime (no RAG/tools yet, or tools disabled)
- Short-term memory = conversation window
- Playground UI with optional traces (model, tokens, latency)
- `AIRequest` / `TokenUsage`

**Exit:** Admin chats with a draft agent in the dashboard without Meta. Switching provider does not change runtime code.

---

## MVP-03 — Knowledge Base + RAG

- Upload TXT, MD, paste, FAQ; PDF parsing
- Job: parse → clean → chunk → embed → pgvector
- `search_knowledge` retrieval in Runtime
- Tenant-scoped metadata on chunks
- Playground shows retrieved chunks in debug panel

**Exit:** Answers cite KB content; unknown facts trigger the honesty policy (no invention).

URL ingestion can follow inside this MVP if time remains; it needs SSRF allowlisting.

---

## MVP-04 — Tools

- Tool registry + Zod validation + execution logs
- `search_knowledge`, `create_lead`, `update_contact`, `get_customer`, `handoff_to_human`
- `get_business_information` from agent config
- Handoff pauses AI, sets `HUMAN_HANDOFF`

Calendar tools (`check_availability`, `create_appointment`, …) ship here **against the internal CalendarProvider** (even if the Calendar UI is later). KalePale adapter waits for partner API.

**Exit:** Playground can create a lead and request a human; tool calls are visible in traces.

---

## MVP-05 — WhatsApp Cloud API

- `WhatsAppAdapter`: verify webhook, inbound text, outbound text
- Per-tenant `ChannelAccount` encrypted credentials
- Idempotent `externalMessageId`
- Delivery/read status stored, not blocking the agent
- Worker path: webhook → queue → runtime → send
- Instagram/Messenger: interface + unimplemented adapters (return `CHANNEL_ERROR` / not configured)

**Exit:** A test WABA number receives an agent reply using the published version. Agent package still has zero WhatsApp imports.

**External dependency:** Meta app, WABA, verify token. Not blocked by KalePale.

---

## MVP-06 — Unified Inbox

- Conversation list, search, filters, status, assignment
- Thread view: customer / AI / human
- Customer profile sidebar
- Human reply via same `ChannelAdapter.sendMessage`
- Resume AI after handoff

**Exit:** Operator can take over a WhatsApp (or web) thread and reply.

---

## MVP-07 — CRM básico

- Contacts / leads CRUD UI
- Default pipeline stages
- Tags and notes
- Link contact ↔ conversation ↔ platformCustomerId (nullable)

**Exit:** A lead created by a tool appears in the Leads view for that tenant.

---

## MVP-08 — Analytics básico

- Worker aggregates: conversations, messages, AI vs human, leads, handoffs, tokens, estimated cost
- Dashboard widgets
- Usage by provider/model per tenant

**Exit:** Owner sees counts for the current tenant and a cost estimate. No billing checkout.

---

## Post-MVP (ordered by ecosystem value)

1. **Web widget** public key + Toqua embed (UC1) — needs Toqua snippet host
2. **KalePale calendar adapter** — needs KalePale `/api/v1` + service JWT
3. **Customer Identity resolve/link** — needs Core runtime
4. Instagram + Facebook Messenger adapters
5. URL/PDF robustness, extra vector stores
6. Provider fallback and spend caps
7. Billing / plans
8. Advanced CRM and automations
9. White-label

---

## Mapping to ecosystem implementation plan

| Ecosystem phase                | This product                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------- |
| Phase 1–2 Core contracts       | Consume shapes; do not implement Core                                         |
| Phase 5 AI Gateway             | This repo is the **first consumer**; keep ports extractable to `@leftside/ai` |
| Phase 6 Notifications WhatsApp | Outbound WhatsApp may later be a Core channel; MVP sends from this product    |
| Phase 7 first integration      | Widget + KalePale tools; after MVP-05 and partner APIs                        |
