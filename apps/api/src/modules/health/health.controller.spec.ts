import { describe, expect, it } from 'vitest';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  it('returns healthy status for the api process', () => {
    const controller = new HealthController(new HealthService());
    const result = controller.getHealth();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('ai-agent');
    expect(result.process).toBe('api');
    expect(typeof result.timestamp).toBe('string');
  });
});
