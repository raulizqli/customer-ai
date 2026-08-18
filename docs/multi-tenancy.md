# Multi-tenancy

**Isolation boundary:** `tenantId`  
**Billing/legal umbrella:** `organizationId`  
**Actor:** `userId` from authenticated session (staff) or service principal (integrations)

---

## Model

```text
User
  └── OrganizationMember[]  →  Organization
                                 └── Tenant[]     ← isolation
                                      └── Agent, Conversation, Contact, …
```

MVP creates one default tenant per organization. Switching tenants (later) is a server-checked membership, not a client header.

## Rules

1. Every query on tenant-owned tables includes `tenantId` from `TenantContext`, never from the request body alone.
2. Unique indexes that include external ids are scoped `(tenantId, …)`.
3. Vector search filters on `tenantId` (and `knowledgeBaseId`). Cross-tenant similarity is a security bug.
4. Channel credentials are per `ChannelAccount` per tenant.
5. Service JWTs to KalePale/Toqua/Core are bound to one tenant + capability set (Integration Registry). The model cannot pass `tenantId`.
6. Audit log records `organizationId`, `tenantId`, actor, action, resource.

## Product RBAC

| Role    | Intent                            |
| ------- | --------------------------------- |
| OWNER   | Billing, delete org, all settings |
| ADMIN   | Agents, channels, team, knowledge |
| MANAGER | Inbox assignment, CRM, analytics  |
| AGENT   | Inbox + assigned conversations    |
| VIEWER  | Read-only dashboards              |

Human inbox operators use AGENT. This is not the AI Agent entity.

Core cross-product capabilities (`products:ai-agent`, `appointments.read`, …) are additive when Core exists. They do not replace this table.

## Customer identity

Inbox `Contact` is this product’s working record (name, channel ids, tags).

Cross-product person is Core `CustomerIdentity` (`cust_*`) linked via `platformCustomerId` and `externalIdentities` (`whatsapp`, `instagram`, `facebook`, `kalepale`, `toqua`).

No automatic merge on phone match. Ambiguous matches stay as candidates.

## Data classification

| Class     | In this product                                                                                                                                                |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| INTERNAL  | Conversation metadata, agent config                                                                                                                            |
| SENSITIVE | Phone, email, message bodies                                                                                                                                   |
| CLINICAL  | **Never stored here.** KalePale partner DTOs must not include notes/diagnoses. If a tool result somehow contains them, drop before LLM and before persistence. |
