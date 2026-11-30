import { useEffect, useState } from 'react';

export type FlociStatus =
  | { state: 'checking' }
  | { state: 'connected'; endpoint: string }
  | { state: 'unreachable'; message: string }
  | { state: 'unconfigured'; message: string };

/** Polls the local backend adapter. The browser never talks to Floci or AWS directly. */
export function useFlociHealth(intervalMs = 10_000): FlociStatus {
  const [status, setStatus] = useState<FlociStatus>({ state: 'checking' });

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const res = await fetch('/api/health');
        const body = (await res.json().catch(() => ({}))) as { endpoint?: string; error?: string; code?: string };
        if (!alive) return;
        if (res.ok) setStatus({ state: 'connected', endpoint: body.endpoint ?? '' });
        else if (body.code === 'UNCONFIGURED') setStatus({ state: 'unconfigured', message: body.error ?? 'FLOCI_ENDPOINT_URL is not set.' });
        else setStatus({ state: 'unreachable', message: body.error ?? `Backend returned ${res.status}` });
      } catch {
        if (alive) setStatus({ state: 'unreachable', message: 'The local backend adapter is not responding.' });
      }
    };
    void check();
    const t = setInterval(check, intervalMs);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [intervalMs]);

  return status;
}
