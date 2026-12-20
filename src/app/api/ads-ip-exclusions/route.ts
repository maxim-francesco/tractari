import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { isAuthorized, isAuthorizedByHash, unauthorized } from '@/lib/report-auth';
import {
  ipExclusionPlan, networkKind, repeatEntryIps, watchedIps, withRepeatEntries, type ClickRow, type NetworkKind,
} from '@/lib/ads-report';

export const dynamic = 'force-dynamic';

// Read by scripts/google-ads-ip-exclusions.js (a Google Ads script) to keep the campaign's
// IP exclusions up to date: `active` is added there, `expired` is removed, `skipped` is left
// alone. Two rules fill the list: the watched browsers of the repeat clicker (fixed lines
// only), and any address with three different ad clicks within an hour.
const HOME_COUNTRY = 'RO';
const LOOKBACK_DAYS = 45;
const ACTIVE_DAYS = 14;
// Mobile carriers put many customers behind one address, so those are released sooner.
const SHARED_DAYS = 1;
const MAX_LOOKUPS = 50;
// SHA-256 of the key the Google Ads script sends. The key opens this endpoint only and is
// kept outside the repository; ADS_REPORT_KEY works here too.
const EXCLUSIONS_KEY_SHA256 = 'cb925cfc26299d3d60e216a614132d84414f0601d26650ec44b7ff88e1555400';

// Network owner from the RIPE registry, which covers Europe (rdap.org, the cross-registry
// redirector, answers 403 to server-side requests). A failed lookup or an address outside
// RIPE yields 'unknown': the watched-browser rule skips it, the repeat-entry rule keeps it
// excluded only for SHARED_DAYS.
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
    // TEST-* ids are our own checks of the site.
    const rows = (await sql`
      SELECT ts, click_id, ip, user_agent, country
      FROM ads_clicks
      WHERE ts >= now() - make_interval(days => ${LOOKBACK_DAYS})
        AND click_id NOT LIKE 'TEST-%'
      ORDER BY ts
    `) as ClickRow[];

    const repeats = repeatEntryIps(rows);
    const watched = watchedIps(rows, { homeCountry: HOME_COUNTRY });
    // Repeat entries first: they must not fall past the lookup limit.
    const ips = [...new Set([...repeats, ...watched].map((entry) => entry.ip))].slice(0, MAX_LOOKUPS);
    const lookups = await Promise.all(ips.map(lookupNetwork));
    const kinds: Record<string, NetworkKind> = {};
    const networks: Record<string, string | null> = {};
    ips.forEach((ip, index) => {
      kinds[ip] = lookups[index].kind;
      networks[ip] = lookups[index].network;
    });

    const now = new Date();
    const plan = withRepeatEntries(
      ipExclusionPlan(watched, kinds, { now, activeDays: ACTIVE_DAYS }),
      repeats,
      kinds,
      { now, activeDays: ACTIVE_DAYS, sharedDays: SHARED_DAYS },
    );
    const withNetwork = <T extends { ip: string }>(entries: T[]) =>
      entries.map((entry) => ({ ...entry, network: networks[entry.ip] ?? null }));

    return NextResponse.json(
      {
        generated_at: new Date().toISOString(),
        note: `Last ${LOOKBACK_DAYS} days. Listed: addresses with 3 different ad clicks within an hour, any browser; and home-country fixed lines used by the watched browsers (Opera on Android, Opera on iOS, Firefox 115 on Windows 7). active = seen in the last ${ACTIVE_DAYS} days (mobile or unknown network: ${SHARED_DAYS}): exclude. expired = older: release. skipped = watched browser on a network that is not a fixed line: leave alone.`,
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
