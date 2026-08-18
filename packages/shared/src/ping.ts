export const PING_QUEUE = 'ping';

export interface PingJobData {
  sentAt: string;
}

export interface PingJobResult {
  ok: true;
  service: 'ai-agent';
  process: 'worker';
  sentAt: string;
  receivedAt: string;
}

export function handlePing(
  data: PingJobData,
  receivedAt = new Date().toISOString(),
): PingJobResult {
  return {
    ok: true,
    service: 'ai-agent',
    process: 'worker',
    sentAt: data.sentAt,
    receivedAt,
  };
}
