import { describe, expect, it } from 'vitest';
import type { HealthResponse, TenantContext } from './index';
import { PLATFORM_ERROR_CODES } from './index';

describe('shared types', () => {
  it('accepts a health payload', () => {
    const payload: HealthResponse = {
      status: 'ok',
      service: 'ai-agent',
      process: 'api',
      timestamp: new Date().toISOString(),
    };

    expect(payload.status).toBe('ok');
    expect(payload.service).toBe('ai-agent');
    expect(payload.timestamp.length).toBeGreaterThan(0);
  });

  it('includes product error codes alongside core codes', () => {
    expect(PLATFORM_ERROR_CODES).toContain('AUTH_REQUIRED');
    expect(PLATFORM_ERROR_CODES).toContain('PROVIDER_ERROR');
    expect(PLATFORM_ERROR_CODES).toContain('TOOL_ERROR');
    expect(PLATFORM_ERROR_CODES).toContain('CHANNEL_ERROR');
  });

  it('describes tenant context without trusting the client', () => {
    const ctx: TenantContext = {
      tenantId: 'ten_1',
      organizationId: 'org_1',
      userId: 'usr_1',
      roles: ['OWNER'],
    };

    expect(ctx.tenantId).toBe('ten_1');
  });
});
