import { randomUUID } from 'node:crypto';
import type { ObservabilityContext } from '@customer-ai/types';

export const SERVICE_NAME = 'ai-agent' as const;

export function createRequestId(): string {
  return randomUUID();
}

export function createObservabilityContext(
  partial: Partial<ObservabilityContext> &
    Pick<ObservabilityContext, 'requestId' | 'correlationId'>,
): ObservabilityContext {
  return {
    service: SERVICE_NAME,
    ...partial,
  };
}
