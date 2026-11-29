import { NextRequest, NextResponse } from 'next/server';
import { clientIp, normalizeCallTap } from '@/lib/ads-report';
import { logCallTap } from '@/lib/ads-click-log';

export const dynamic = 'force-dynamic';

// Receives the beacon CallClickTracker sends when a phone or WhatsApp link is tapped and
// writes it to ads_call_taps. Always answers 204: the visitor is already dialling.
const done = () => new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

function decoded(value: string | null): string | undefined {
  if (!value) return undefined;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Only the site's own pages may report taps.
    if (request.headers.get('sec-fetch-site') !== 'same-origin') return done();

    const tap = normalizeCallTap(await request.json().catch(() => null));
    const userAgent = request.headers.get('user-agent');
    if (!tap || !userAgent) return done();

    await logCallTap({
      ...tap,
      ip: clientIp(request.headers.get('x-forwarded-for'), request.headers.get('x-real-ip')),
      user_agent: userAgent,
      country: request.headers.get('x-vercel-ip-country') || undefined,
      region: request.headers.get('x-vercel-ip-country-region') || undefined,
      city: decoded(request.headers.get('x-vercel-ip-city')),
    });
  } catch {
    // Fail-silent
  }
  return done();
}
