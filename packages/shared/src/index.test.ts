import { describe, expect, it } from 'vitest';
import { createPlatformError, createRequestId, handlePing, SERVICE_NAME } from './index';

describe('shared helpers', () => {
  it('creates a platform error with a request id', () => {
    const requestId = createRequestId();
    const error = createPlatformError('VALIDATION_ERROR', 'Invalid payload', requestId);

    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.requestId).toBe(requestId);
    expect(requestId.length).toBeGreaterThan(0);
  });

  it('handles a ping job without Redis', () => {
    const result = handlePing({ sentAt: '2026-08-17T00:00:00.000Z' }, '2026-08-17T00:00:01.000Z');

    expect(result.ok).toBe(true);
    expect(result.service).toBe(SERVICE_NAME);
    expect(result.process).toBe('worker');
    expect(result.sentAt).toBe('2026-08-17T00:00:00.000Z');
    expect(result.receivedAt).toBe('2026-08-17T00:00:01.000Z');
  });
});
