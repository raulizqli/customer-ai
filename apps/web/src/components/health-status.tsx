'use client';

import { useQuery } from '@tanstack/react-query';
import type { HealthResponse } from '@customer-ai/types';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3201';

async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${apiUrl}/health`);
  if (!response.ok) {
    throw new Error(`Health check failed (${response.status})`);
  }
  return (await response.json()) as HealthResponse;
}

export function HealthStatus() {
  const query = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    refetchInterval: 15_000,
  });

  if (query.isLoading) {
    return (
      <p className="text-sm text-slate-500" role="status">
        Comprobando API…
      </p>
    );
  }

  if (query.isError) {
    return (
      <p className="text-sm text-red-700" role="alert">
        API no disponible. Arranca `pnpm dev` y verifica {apiUrl}/health.
      </p>
    );
  }

  if (!query.data) {
    return (
      <p className="text-sm text-slate-500" role="status">
        Comprobando API…
      </p>
    );
  }

  return (
    <p className="text-sm text-slate-700" role="status">
      API {query.data.status} · {query.data.service} ({query.data.process})
    </p>
  );
}
