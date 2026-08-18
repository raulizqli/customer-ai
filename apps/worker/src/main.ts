import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { handlePing, PING_QUEUE, type PingJobData } from '@customer-ai/shared';
import { getRedisUrl } from './env';

async function main() {
  const connection = new IORedis(getRedisUrl(), { maxRetriesPerRequest: null });

  connection.on('error', (error: Error) => {
    console.error('[worker] Redis error', error.message);
  });

  const worker = new Worker<PingJobData>(
    PING_QUEUE,
    async (job) => {
      const result = handlePing(job.data);
      console.info('[worker] ping', result);
      return result;
    },
    { connection },
  );

  worker.on('failed', (job, error) => {
    console.error('[worker] job failed', job?.id, error.message);
  });

  const queue = new Queue<PingJobData>(PING_QUEUE, { connection });
  await queue.add('startup', { sentAt: new Date().toISOString() });

  console.info('[worker] listening on queue', PING_QUEUE);

  const shutdown = async () => {
    await worker.close();
    await queue.close();
    connection.disconnect();
  };

  process.on('SIGINT', () => {
    void shutdown().then(() => process.exit(0));
  });
  process.on('SIGTERM', () => {
    void shutdown().then(() => process.exit(0));
  });
}

void main();
