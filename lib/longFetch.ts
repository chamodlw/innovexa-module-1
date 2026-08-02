// Node's built-in fetch (undici) applies its own default headers/body
// timeouts (~5 min) *underneath* any AbortSignal passed to fetch() — so a
// slow-but-succeeding call (e.g. cold-start Surya OCR) gets killed at 5 min
// regardless of a longer AbortSignal.timeout(). Route long-running pipeline
// calls through an explicit undici Agent with matching timeouts instead.
import { Agent, fetch as undiciFetch } from 'undici'

export function longFetch(url: string, init: RequestInit, timeoutMs: number) {
  const agent = new Agent({
    headersTimeout: timeoutMs,
    bodyTimeout: timeoutMs,
    connectTimeout: 30_000,
  })
  return undiciFetch(url, {
    ...(init as any),
    dispatcher: agent,
    signal: AbortSignal.timeout(timeoutMs),
  }) as unknown as Promise<Response>
}
