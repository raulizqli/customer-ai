import { describe, expect, it } from 'vitest';
import { getRedisUrl } from './env';

describe('worker env', () => {
  it('defaults Redis to localhost', () => {
    expect(getRedisUrl({})).toBe('redis://127.0.0.1:6379');
  });

  it('reads REDIS_URL when provided', () => {
    expect(getRedisUrl({ REDIS_URL: 'redis://redis:6379' })).toBe('redis://redis:6379');
  });
});
