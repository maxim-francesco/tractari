import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { clientIp, isClickId, shouldShowRepeatNotice } from '@/lib/ads-report';

export const dynamic = 'force-dynamic';

// Called by RepeatClickNotice when a page was opened from an ad. Answers only whether this
// connection + browser has arrived through the ad often enough to be shown the notice.
const answer = (show: boolean) => NextResponse.json({ show }, { headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: NextRequest) {
  try {
    // Only the site's own pages may ask; other callers get the neutral answer.
    if (request.headers.get('sec-fetch-site') !== 'same-origin') return answer(false);

    const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
    const clickId = body?.id;
    const dbUrl = process.env.DATABASE_URL;
    const ip = clientIp(request.headers.get('x-forwarded-for'), request.headers.get('x-real-ip'));
    const userAgent = request.headers.get('user-agent');
    if (!isClickId(clickId) || !dbUrl || !userAgent || ip === 'unknown') return answer(false);

    // The current click is left out: the proxy may or may not have written it yet.
    const sql = neon(dbUrl);
    const [row] = await sql`
      SELECT COUNT(DISTINCT click_id)::int AS prior
      FROM ads_clicks
      WHERE ip = ${ip} AND user_agent = ${userAgent} AND click_id <> ${clickId}
        AND ts >= now() - interval '7 days'
    `;
    return answer(shouldShowRepeatNotice({ ip, userAgent, priorClickIds: Number(row?.prior ?? 0) }));
  } catch (error) {
    console.error('ads_repeat_check_failed', error instanceof Error ? error.name : 'unknown');
    return answer(false);
  }
}
