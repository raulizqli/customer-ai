/** Shared API / domain types. Shapes aligned with Left Side platform-core contracts. */

export type HealthStatus = 'ok' | 'degraded' | 'error';

export interface HealthResponse {
  status: HealthStatus;
  service: 'ai-agent';
  process: 'api' | 'worker';
  timestamp: string;
}

/** Core platform codes plus product-specific codes from ADR-0001. */
export const PLATFORM_ERROR_CODES = [
  'AUTH_REQUIRED',
  'FORBIDDEN',
  'TENANT_NOT_FOUND',
  'RESOURCE_NOT_FOUND',
  'RATE_LIMITED',
  'INTEGRATION_DISABLED',
  'EXTERNAL_SERVICE_ERROR',
  'VALIDATION_ERROR',
  'PROVIDER_ERROR',
  'TOOL_ERROR',
  'CHANNEL_ERROR',
  'INTEGRATION_ERROR',
  'INTERNAL_ERROR',
] as const;

export type PlatformErrorCode = (typeof PLATFORM_ERROR_CODES)[number];

export interface PlatformError {
  code: PlatformErrorCode | string;
  message: string;
  requestId: string;
}

export interface ObservabilityContext {
  requestId: string;
  correlationId: string;
  organizationId?: string;
  tenantId?: string;
  userId?: string;
  conversationId?: string;
  agentId?: string;
  messageId?: string;
  service: 'ai-agent';
  eventId?: string;
}

export type MembershipRole = 'OWNER' | 'ADMIN' | 'MANAGER' | 'AGENT' | 'VIEWER';

export type MembershipStatus = 'ACTIVE' | 'INVITED' | 'REVOKED';

export type UserStatus = 'ACTIVE' | 'DISABLED';

/**
 * Bound by the API from the session or service credential.
 * Never accepted as the sole source of truth from a browser.
 */
export interface TenantContext {
  tenantId: string;
  organizationId: string;
  userId?: string;
  roles?: MembershipRole[];
}

export type DataClassification = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'SENSITIVE' | 'CLINICAL';
