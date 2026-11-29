import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { isAuthorized, isAuthorizedByHash, unauthorized } from '@/lib/report-auth';
import { ipExclusionPlan, networkKind, watchedIps, type ClickRow, type NetworkKind } from '@/lib/ads-report';

export const dynamic = 'force-dynamic';

// Read by scripts/google-ads-ip-exclusions.js (a Google Ads script) to keep the campaign's
// IP exclusions on the repeat clicker's current home address: `active` is added there,
// `expired` is removed, `skipped` is never excluded (mobile carriers, data centres).
const HOME_COUNTRY = 'RO';
const LOOKBACK_DAYS = 45;
const ACTIVE_DAYS = 14;
const MAX_LOOKUPS = 25;
// SHA-256 of the key the Google Ads script sends. The key opens this endpoint only and is
// kept outside the repository; ADS_REPORT_KEY works here too.
const EXCLUSIONS_KEY_SHA256 = 'cb925cfc26299d3d60e216a614132d84414f0601d26650ec44b7ff88e1555400';

// Network owner from the RIPE registry, which covers Europe (rdap.org, the cross-registry
// redirector, answers 403 to server-side requests). A failed lookup or an address outside
// RIPE yields 'unknown', which the plan skips, so an address is excluded only when it is
// known to be a fixed line.
async function lookupNetwork(ip: string): Promise<{ kind: NetworkKind; network: string | null }> {
  try {
    const response = await fetch(`https://rdap.db.ripe.net/ip/${ip}`, {
      headers: { Accept: 'application/rdap+json' },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 86_400 },
    });
    if (!response.ok) return { kind: 'unknown', network: null };
    const data = (await response.json()) as { name?: string; remarks?: { description?: string[] }[] };
    const name = data.name ?? null;
    const remarks = (data.remarks ?? []).map((remark) => (remark.description ?? []).join(' ')).join(' / ') || null;
    return { kind: networkKind(name, remarks), network: [name, remarks].filter(Boolean).join(' | ').slice(0, 160) || null };
  } catch {
    return { kind: 'unknown', network: null };
  }
}

export async function GET(request: NextRequest) {
  const reportKey = process.env.ADS_REPORT_KEY;
  const allowed = isAuthorizedByHash(request, EXCLUSIONS_KEY_SHA256)
    || (Boolean(reportKey) && isAuthorized(request, reportKey as string));
  if (!allowed) return unauthorized();

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) return NextResponse.json({ error: 'no database configured' }, { status: 503 });

  try {
    const sql = neon(dbUrl);
    // Coarse filter in SQL; watchedDevice() makes the exact decision.
    const rows = (await sql`
      SELECT ts, click_id, ip, user_agent, country
      FROM ads_clicks
      WHERE ts >= now() - make_interval(days => ${LOOKBACK_DAYS})
        AND (user_agent LIKE '%OPR/%' OR user_agent LIKE '%OPT/%' OR user_agent LIKE '%Windows NT 6.1%')
      ORDER BY ts
    `) as ClickRow[];

    const ips = watchedIps(rows, { homeCountry: HOME_COUNTRY }).slice(0, MAX_LOOKUPS);
    const lookups = await Promise.all(ips.map((entry) => lookupNetwork(entry.ip)));
    const kinds: Record<string, NetworkKind> = {};
    const networks: Record<string, string | null> = {};
    ips.forEach((entry, index) => {
      kinds[entry.ip] = lookups[index].kind;
      networks[entry.ip] = lookups[index].network;
    });

    const plan = ipExclusionPlan(ips, kinds, { now: new Date(), activeDays: ACTIVE_DAYS });
    const withNetwork = <T extends { ip: string }>(entries: T[]) =>
      entries.map((entry) => ({ ...entry, network: networks[entry.ip] }));

    return NextResponse.json(
      {
        generated_at: new Date().toISOString(),
        note: `Home-country addresses used in the last ${LOOKBACK_DAYS} days by the watched browsers (Opera on Android, Opera on iOS, Firefox 115 on Windows 7). active = fixed line (home or company) seen in the last ${ACTIVE_DAYS} days: exclude. expired = fixed line, but older: release. skipped = never exclude.`,
        active: withNetwork(plan.active),
        expired: withNetwork(plan.expired),
        skipped: withNetwork(plan.skipped),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('ads_ip_exclusions_failed', error instanceof Error ? error.name : 'unknown');
    return NextResponse.json({ error: 'internal server error' }, { status: 500 });
  }
}
