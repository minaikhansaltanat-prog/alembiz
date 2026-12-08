import { CrmPermanentError } from "./types";

export type RetryOptions = { attempts?: number; baseDelayMs?: number; timeoutMs?: number; sleep?: (ms: number) => Promise<void> };

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** HTTP statuses worth another try: rate limit and server-side failures. */
export function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

/**
 * Runs `fn` with exponential backoff (base, 3x base, 9x base...).
 * Each attempt gets its own AbortSignal with a timeout. CrmPermanentError stops at once.
 */
export async function withRetry<T>(fn: (signal: AbortSignal) => Promise<T>, opts: RetryOptions = {}): Promise<T> {
  const attempts = opts.attempts ?? 3;
  const base = opts.baseDelayMs ?? 400;
  const timeout = opts.timeoutMs ?? 8000;
  const sleep = opts.sleep ?? defaultSleep;
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn(AbortSignal.timeout(timeout));
    } catch (err) {
      last = err;
      if (err instanceof CrmPermanentError || i === attempts - 1) break;
      await sleep(base * 3 ** i);
    }
  }
  throw last;
}

/** fetch + status triage: retryable statuses throw a plain Error, other non-2xx throw CrmPermanentError. */
export async function fetchJson(url: string, init: RequestInit, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(url, { ...init, signal });
  const text = await res.text();
  if (!res.ok) {
    // Never echo the body: it can contain the payload with personal data.
    const msg = `HTTP ${res.status}`;
    throw isRetryableStatus(res.status) ? new Error(msg) : new CrmPermanentError(msg);
  }
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new CrmPermanentError("invalid JSON");
  }
}
