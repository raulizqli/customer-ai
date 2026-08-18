import { Button } from '@customer-ai/ui';
import { HealthStatus } from '@/components/health-status';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3201';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-8 px-6 py-16">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-700">
          AI Customer Agent
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Scaffold listo. Autenticación, agentes y canales llegan en los siguientes slices. Este
          proceso escucha en el puerto 3200.
        </p>
      </div>

      <HealthStatus />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" disabled>
          Entrar (próximamente)
        </Button>
        <span className="text-sm text-slate-500">API → {apiUrl}</span>
      </div>
    </main>
  );
}
