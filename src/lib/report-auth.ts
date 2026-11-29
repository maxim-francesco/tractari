import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { matchesKeyHash } from '@/lib/key-hash';

// Shared by the ads report endpoints, all protected by ADS_REPORT_KEY.
// Accepted credentials: `?key=`, `Authorization: Bearer <key>`, `X-API-Key: <key>`, or
// HTTP Basic (any user name, password = the key; the browser prompts, no secret in the URL).

export function unauthorized() {
  return NextResponse.json(
    { error: 'unauthorized' },
    { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="ads-report", charset="UTF-8"', 'Cache-Control': 'no-store' } }
  );
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function providedKey(request: NextRequest): string | null {
  const header = request.headers.get('authorization') || '';
  if (/^Basic\s+/i.test(header)) {
    try {
      const decoded = Buffer.from(header.replace(/^Basic\s+/i, ''), 'base64').toString('utf8');
      return decoded.slice(decoded.indexOf(':') + 1);
    } catch {
      return null;
    }
  }
  const bearer = /^Bearer\s+/i.test(header) ? header.replace(/^Bearer\s+/i, '') : null;
  return request.nextUrl.searchParams.get('key') || bearer || request.headers.get('x-api-key');
}

export function isAuthorized(request: NextRequest, reportKey: string): boolean {
  const key = providedKey(request);
  return Boolean(key) && safeEqual(key as string, reportKey);
}

// For an endpoint with its own key, of which only the SHA-256 is stored in the source.
export function isAuthorizedByHash(request: NextRequest, keySha256Hex: string): boolean {
  return matchesKeyHash(providedKey(request), keySha256Hex);
}
