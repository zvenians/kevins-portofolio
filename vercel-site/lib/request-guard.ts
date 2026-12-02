import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

export class RequestError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

export async function readJson(request: Request, limit: number) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
    throw new RequestError(415, 'INVALID_CONTENT_TYPE');
  }
  if (Number(request.headers.get('content-length')) > limit) throw new RequestError(413, 'PAYLOAD_TOO_LARGE');
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, 'INVALID_JSON');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        throw new RequestError(413, 'PAYLOAD_TOO_LARGE');
      }
      chunks.push(value);
    }
    const input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new RequestError(400, 'INVALID_JSON');
    return input as Record<string, unknown>;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, 'INVALID_JSON');
  } finally {
    reader.releaseLock();
  }
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  return origin === new URL(request.url).origin && request.headers.get('sec-fetch-site') !== 'cross-site';
}

export function fingerprint(input: string) {
  const secret = process.env.PORTFOLIO_RATE_LIMIT_SECRET;
  if (!secret || secret.length < 32) throw new RequestError(503, 'PROTECTION_UNAVAILABLE');
  return createHmac('sha256', secret).update(input).digest('hex');
}

const increment = `local count=redis.call('INCR',KEYS[1])
if count == 1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end
return count`;

export async function enforceRateLimit(request: Request, bucket: string, max: number, seconds: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url?.startsWith('https://') || !token) throw new RequestError(503, 'PROTECTION_UNAVAILABLE');
  const forwarded = process.env.VERCEL === '1' ? request.headers.get('x-vercel-forwarded-for')?.trim() : undefined;
  const client = forwarded && isIP(forwarded) ? forwarded : 'unidentified';
  const key = 'portfolio:v1:' + bucket + ':' + fingerprint(client);
  let count: unknown;
  try {
    const result = await fetch(url, {
      method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(2000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', increment, 1, key, seconds])
    });
    if (result.ok) count = (await result.json()).result;
  } catch {
    throw new RequestError(503, 'PROTECTION_UNAVAILABLE');
  }
  if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 1) throw new RequestError(503, 'PROTECTION_UNAVAILABLE');
  if (count > max) throw new RequestError(429, 'RATE_LIMITED');
}
