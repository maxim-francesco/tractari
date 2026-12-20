import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { isAuthorized, isAuthorizedByHash, unauthorized } from '@/lib/report-auth';
import {
  companionIps, ipExclusionPlan, mergePlans, networkKind, pinnedPlan, repeatEntryIps, watchedIps, withRepeatEntries,
  type ClickRow, type NetworkKind,
} from '@/lib/ads-report';

export const dynamic = 'force-dynamic';

// Read by scripts/google-ads-ip-exclusions.js (a Google Ads script) to keep the campaign's
// IP exclusions up to date: `active` is added there, `expired` is removed, `skipped` is left
// alone. The list is filled by: the watched browsers of the repeat clicker (fixed lines and
// VPNs, any country), his iPhone's plain Safari on fixed lines, any address with three
// different ad clicks within an hour, and the addresses pinned below.
const LOOKBACK_DAYS = 30;
const ACTIVE_DAYS = 14;
const VPN_DAYS = 7;
// Mobile carriers put many customers behind one address, so those are released sooner.
const SHARED_DAYS = 1;
const MAX_LOOKUPS = 80;
// Fixed lines the repeat clicker used in November and December 2026, excluded on request.
const PINNED_UNTIL = '2027-01-04T00:00:00+02:00';
const PINNED: Record<string, string> = {
  '82.76.245.205': PINNED_UNTIL,
  '82.76.153.146': PINNED_UNTIL,
  '82.77.77.253': PINNED_UNTIL,
  '86.125.197.209': PINNED_UNTIL,
};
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
    const watched = watchedIps(rows);
    const companions = companionIps(rows);
    // Watched browsers last: they are the many, so only their oldest can pass the lookup limit.
    const ips = [...new Set([...repeats, ...companions, ...watched].map((entry) => entry.ip))].slice(0, MAX_LOOKUPS);
    const lookups = await Promise.all(ips.map(lookupNetwork));
    const kinds: Record<string, NetworkKind> = {};
    const networks: Record<string, string | null> = {};
    ips.forEach((ip, index) => {
      kinds[ip] = lookups[index].kind;
      networks[ip] = lookups[index].network;
    });

    const now = new Date();
    const plan = withRepeatEntries(
      mergePlans(
        pinnedPlan(PINNED, now),
        ipExclusionPlan(watched, kinds, { now, activeDays: ACTIVE_DAYS, vpnDays: VPN_DAYS }),
        ipExclusionPlan(companions, kinds, { now, activeDays: ACTIVE_DAYS }),
      ),
      repeats,
      kinds,
      { now, activeDays: ACTIVE_DAYS, sharedDays: SHARED_DAYS },
    );
    const withNetwork = <T extends { ip: string }>(entries: T[]) =>
      entries.map((entry) => ({ ...entry, network: networks[entry.ip] ?? null }));

    return NextResponse.json(
      {
        generated_at: new Date().toISOString(),
        note: `Last ${LOOKBACK_DAYS} days. Listed: addresses with 3 different ad clicks within an hour, any browser; fixed lines and VPNs used by the watched browsers (Opera on Android, Opera on iOS, Firefox 115 on Windows 7); fixed lines with 2 different clicks from Safari 26.6.1 on iPhone; addresses pinned by hand. active = exclude: fixed lines for ${ACTIVE_DAYS} days after the last visit, VPNs ${VPN_DAYS}, repeat entries on mobile or unknown networks ${SHARED_DAYS}. expired = older: release. skipped = mobile or unknown network: leave alone.`,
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
