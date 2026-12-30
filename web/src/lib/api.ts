import 'server-only';
import type { LeadEvent } from '@kohedha-one/shared/options';

export type Plan = 1 | 2 | 3;
export type SavedLead = { ref: string; plan: Plan; standard: boolean };
export type LeadView = SavedLead & { event: LeadEvent };
export type ProposalView = {
  plan: Plan;
  priceLkr: number | null;
  expired: boolean;
  notes: string;
  validUntil: string;
  event: LeadEvent;
};

/** The only way the site reaches the API. The key stays on the server. */
export function apiFetch(path: string, init: RequestInit = {}) {
  const { API_URL, API_KEY } = process.env;
  if (!API_URL || !API_KEY) throw new Error('API_URL and API_KEY must be set.');
  return fetch(new URL(path, API_URL), {
    ...init,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
    headers: { 'x-api-key': API_KEY, ...init.headers },
  });
}

/** Null for "not found"; throws if the API is down. */
export async function apiGet<T>(path: string): Promise<T | null> {
  const res = await apiFetch(path);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API answered ${res.status}`);
  return (await res.json()) as T;
}
