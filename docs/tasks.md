# Initial tasks

P0 scaffold is done. Later slices wait for an explicit instruction.

## P0 — Scaffold

Done (T001–T010). Monorepo, Docker, health, worker ping, CI, docs.

## P1 — MVP-01 Auth + tenancy

| ID   | Task                                                  |
| ---- | ----------------------------------------------------- |
| T011 | Choose and wire auth library (see D1)                 |
| T012 | Register / login / logout / session                   |
| T013 | Create Organization + default Tenant on first user    |
| T014 | Membership + role enum + guards                       |
| T015 | TenantContext from session; reject spoofed tenant ids |
| T016 | AuditLog for member invite/role change                |
| T017 | Tests: cannot cross tenants                           |
| T018 | Settings/Team minimal UI                              |

## P2 — MVP-02 Agent + Playground

| ID   | Task                                                                  |
| ---- | --------------------------------------------------------------------- |
| T019 | `packages/ai` ports + Mock + OpenAI + Gemini                          |
| T020 | Prisma: Agent, AgentVersion, Conversation, Message, Usage             |
| T021 | Agent CRUD + version state machine (draft/testing/published/rollback) |
| T022 | `packages/agent` runtime without tools/RAG                            |
| T023 | Playground API + UI + optional traces                                 |
| T024 | Token usage persistence                                               |
| T025 | Tests: mock provider, version publish, tenant isolation               |

## P3 — MVP-03 Knowledge

| ID   | Task                                                 |
| ---- | ---------------------------------------------------- |
| T026 | Document upload + parsers (txt, md, pdf)             |
| T027 | Chunker + embedding job in worker                    |
| T028 | pgvector `VectorStore` + tenant filter               |
| T029 | Retrieval in runtime + Playground chunk debug        |
| T030 | Honesty policy tests (no-KB → refuse business facts) |

## P4 — MVP-04 Tools + handoff

| ID   | Task                                                             |
| ---- | ---------------------------------------------------------------- |
| T031 | Tool registry, Zod, ToolExecutionLog                             |
| T032 | CRM tables + `create_lead` / `get_customer` / `update_contact`   |
| T033 | `handoff_to_human` + conversation status                         |
| T034 | Internal `CalendarProvider` + appointment tools (no UI required) |
| T035 | Authorization tests: tool cannot change tenant                   |

## P5 — MVP-05 WhatsApp

| ID   | Task                                                          |
| ---- | ------------------------------------------------------------- |
| T036 | `packages/channels` ChannelAdapter + Web adapter (Playground) |
| T037 | WhatsAppAdapter webhook verify + inbound/outbound text        |
| T038 | Encrypt ChannelAccount secrets                                |
| T039 | Idempotent message ingest + worker pipeline                   |
| T040 | Status webhooks (delivered/read)                              |
| T041 | Instagram/Messenger stub adapters                             |

## P6 — Inbox / CRM UI / Analytics

| ID   | Task                                     |
| ---- | ---------------------------------------- |
| T042 | Inbox list/thread/assignment/human send  |
| T043 | Contacts + Leads + Pipeline UI           |
| T044 | Analytics read model + dashboard widgets |
| T045 | Usage view per provider/model            |

## Docs (keep current as slices land)

| ID   | Task                                                                           |
| ---- | ------------------------------------------------------------------------------ |
| T046 | Fill `development.md`, `deployment.md`, `authentication.md` during P0–P1       |
| T047 | `ai-agent.md`, `rag.md`, `tools.md`, `channels.md`, `database.md` during P2–P5 |

## Explicitly not in the first implementation instruction

- KalePale HTTP client
- Toqua widget snippet
- Billing
- Instagram/Facebook production webhooks
- Migrating identity to Core
