import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3201),
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgresql://postgres:postgres@localhost:5433/customer_ai?schema=public'),
  DIRECT_URL: z
    .string()
    .min(1)
    .default('postgresql://postgres:postgres@localhost:5433/customer_ai?schema=public'),
  REDIS_URL: z.string().min(1).default('redis://127.0.0.1:6379'),
  WEB_ORIGIN: z.string().min(1).default('http://localhost:3200'),
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): AppEnv {
  return envSchema.parse(raw);
}
