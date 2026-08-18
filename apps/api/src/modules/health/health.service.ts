import { Injectable } from '@nestjs/common';
import type { HealthResponse } from '@customer-ai/types';

@Injectable()
export class HealthService {
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: 'ai-agent',
      process: 'api',
      timestamp: new Date().toISOString(),
    };
  }
}
