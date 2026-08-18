import type { PlatformError, PlatformErrorCode } from '@customer-ai/types';

export function createPlatformError(
  code: PlatformErrorCode,
  message: string,
  requestId: string,
): PlatformError {
  return { code, message, requestId };
}
