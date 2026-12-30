'use server';

import { headers } from 'next/headers';
import { apiFetch, type SavedLead } from '@/lib/api';

export type SubmitResult =
  | ({ ok: true; created: boolean } & SavedLead)
  | { ok: false; code: string; message: string };

const failed = { ok: false, code: 'unavailable', message: '' } as const;

export async function submitLead(payload: unknown): Promise<SubmitResult> {
  const requestHeaders = await headers();
  // The last forwarded address is the one our own host added.
  const ip =
    requestHeaders.get('x-real-ip') ??
    requestHeaders.get('x-forwarded-for')?.split(',').at(-1)?.trim();

  try {
    const res = await apiFetch('/v1/leads', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(ip && { 'x-visitor-ip': ip }) },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (res.ok) return { ok: true, created: res.status === 201, ...(body as SavedLead) };
    return res.status < 500 && res.status !== 401
      ? { ok: false, code: body.error.code, message: body.error.message }
      : failed;
  } catch {
    return failed;
  }
}
