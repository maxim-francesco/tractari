// Pure helpers for the ads click log: report, repeat-click notice, IP exclusion plan (no imports, so tests can load this file directly).

// Networks owned by Google (ARIN/RIPE registry, checked 2026-11-13). Requests from them
// carry an ad click id but are Chrome prefetches or Google's own fetches, not visitors,
// so they are kept out of the repeat-clicker list.
const GOOGLE_NETWORKS: { cidr: string; label: string }[] = [
  { cidr: '162.120.184.0/21', label: 'Chrome private prefetch proxy' },
  { cidr: '72.14.192.0/18', label: 'Google' },
  { cidr: '66.249.64.0/19', label: 'Google' },
  { cidr: '193.186.4.0/24', label: 'Google Ireland' },
];

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = value * 256 + octet;
  }
  return value;
}

// Label of the Google network an IPv4 address belongs to, or null.
export function googleNetworkLabel(ip: string): string | null {
  const address = ipv4ToInt(ip);
  if (address === null) return null;
  for (const { cidr, label } of GOOGLE_NETWORKS) {
    const [base, bits] = cidr.split('/');
    const size = 2 ** (32 - Number(bits));
    const start = ipv4ToInt(base) as number;
    if (address >= start && address < start + size) return label;
  }
  return null;
}

// Repeat-clicker threshold: distinct ad click ids from one IP in the range. Default 3.
export function parseMinClicks(value: string | null): number {
  const parsed = Number.parseInt(value ?? '', 10);
  if (!Number.isFinite(parsed)) return 3;
  return Math.min(Math.max(parsed, 2), 1000);
}

// Explicit IP filter for the CSV export (`ip=a,b`). Anything that is not an IP is dropped.
export function parseIpList(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => /^[0-9a-fA-F:.]{3,45}$/.test(item))
    .slice(0, 50);
}

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let text = value instanceof Date ? value.toISOString() : String(value);
  // A leading = + - @ would run as a formula when the file is opened in a spreadsheet.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// RFC 4180 CSV with a UTF-8 BOM, so Excel reads Romanian city names correctly.
export function toCsv(columns: string[], rows: Record<string, unknown>[]): string {
  const lines = [columns.join(','), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(','))];
  return `﻿${lines.join('\r\n')}\r\n`;
}

// ---- Browser signatures -------------------------------------------------------------
// Click fraud through VPNs shows up as one browser signature (exact user agent) spread
// over many IPs, often outside the targeted country and in bursts. Grouping by IP misses it.

export type ClickRow = {
  ts: string | Date;
  click_id: string | null;
  ip: string | null;
  user_agent: string | null;
  country: string | null;
};

export type SignatureSummary = {
  user_agent: string;
  browser: string;
  logged_requests: number;
  distinct_click_ids: number;
  distinct_ips: number;
  first_ts: string;
  last_ts: string;
  countries: string;
  outside_home_requests: number;
  bursts: number;
  flags: string[];
};

const BURST_WINDOW_MS = 15 * 60 * 1000;
const BURST_MIN_CLICK_IDS = 3;

const BROWSER_NAMES: Record<string, string> = {
  OPR: 'Opera', Edg: 'Edge', EdgA: 'Edge', SamsungBrowser: 'Samsung Internet', Firefox: 'Firefox',
  FxiOS: 'Firefox', CriOS: 'Chrome', Chrome: 'Chrome', Version: 'Safari',
};

// Short, human-readable name. The reduced Chrome user agent ("Android 10; K") is shared by
// every Chrome user on Android, so the name is a hint, never proof of one person.
export function browserName(userAgent: string): string {
  const os = /iPhone|iPad/.test(userAgent) ? 'iOS'
    : /Android/.test(userAgent) ? 'Android'
    : /Windows/.test(userAgent) ? 'Windows'
    : /Macintosh/.test(userAgent) ? 'macOS'
    : /Linux/.test(userAgent) ? 'Linux' : 'other';
  const match = userAgent.match(/(OPR|EdgA?|SamsungBrowser|Firefox|FxiOS|CriOS)\/(\d+)/)
    ?? userAgent.match(/(Chrome)\/(\d+)/)
    ?? userAgent.match(/(Version)\/(\d+)/);
  return match ? `${BROWSER_NAMES[match[1]]} ${match[2]} / ${os}` : `unknown / ${os}`;
}

// Non-overlapping 15-minute windows that contain at least 3 distinct click ids.
function countBursts(sorted: { time: number; clickId: string }[]): number {
  let bursts = 0;
  let i = 0;
  while (i < sorted.length) {
    const ids = new Set<string>();
    let j = i;
    while (j < sorted.length && sorted[j].time - sorted[i].time <= BURST_WINDOW_MS) {
      ids.add(sorted[j].clickId);
      j++;
    }
    if (ids.size >= BURST_MIN_CLICK_IDS) {
      bursts++;
      i = j;
    } else {
      i++;
    }
  }
  return bursts;
}

// One summary per exact user agent, Google networks left out, most click ids first.
// A signature is flagged only when it is spread over several IPs AND shows a second sign
// (traffic from outside the home country, or bursts); many IPs alone is normal for a
// common phone browser.
export function summarizeSignatures(
  rows: ClickRow[],
  options: { homeCountry?: string; minIps?: number; minClicks?: number } = {},
): SignatureSummary[] {
  const homeCountry = options.homeCountry ?? 'RO';
  const minIps = options.minIps ?? 3;
  const minClicks = options.minClicks ?? 3;
  const groups = new Map<string, ClickRow[]>();
  for (const row of rows) {
    if (!row.user_agent || !row.ip || googleNetworkLabel(row.ip)) continue;
    const group = groups.get(row.user_agent);
    if (group) group.push(row);
    else groups.set(row.user_agent, [row]);
  }

  const summaries: SignatureSummary[] = [];
  for (const [userAgent, group] of groups) {
    const events = group
      .map((row) => ({ time: new Date(row.ts).getTime(), clickId: row.click_id ?? '' }))
      .filter((event) => Number.isFinite(event.time))
      .sort((a, b) => a.time - b.time);
    if (events.length === 0) continue;
    const countryCounts = new Map<string, number>();
    for (const row of group) {
      const country = row.country || 'unknown';
      countryCounts.set(country, (countryCounts.get(country) ?? 0) + 1);
    }
    const outside = group.filter((row) => row.country && row.country !== homeCountry).length;
    const distinctIps = new Set(group.map((row) => row.ip)).size;
    const distinctClickIds = new Set(group.map((row) => row.click_id)).size;
    const bursts = countBursts(events);

    const flags: string[] = [];
    if (distinctIps >= minIps && distinctClickIds >= minClicks) {
      if (outside > 0) flags.push(`${outside} requests from outside ${homeCountry}`);
      if (bursts > 0) flags.push(`${bursts} burst${bursts === 1 ? '' : 's'} of ${BURST_MIN_CLICK_IDS}+ click ids in 15 min`);
    }

    summaries.push({
      user_agent: userAgent,
      browser: browserName(userAgent),
      logged_requests: group.length,
      distinct_click_ids: distinctClickIds,
      distinct_ips: distinctIps,
      first_ts: new Date(events[0].time).toISOString(),
      last_ts: new Date(events[events.length - 1].time).toISOString(),
      countries: [...countryCounts.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c}=${n}`).join(', '),
      outside_home_requests: outside,
      bursts,
      flags,
    });
  }
  return summaries.sort((a, b) => b.distinct_click_ids - a.distinct_click_ids || b.logged_requests - a.logged_requests);
}

// ---- Repeat-click notice ------------------------------------------------------------
// A visitor who keeps arriving through the ad is told, on the page, that ad clicks are
// logged. The visitor is recognised by connection + browser (no cookie is stored).

// Same rule as proxy.ts, so the notice counts the rows the proxy wrote.
export function clientIp(forwardedFor: string | null, realIp: string | null): string {
  const first = forwardedFor?.split(',')[0]?.trim();
  return first || realIp?.trim() || 'unknown';
}

export function isClickId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,255}$/.test(value);
}

// Earlier distinct ad click ids (7 days) after which the notice is shown: the third click.
const REPEAT_NOTICE_PRIOR_CLICK_IDS = 2;

export function shouldShowRepeatNotice(visitor: {
  ip: string;
  userAgent: string | null;
  priorClickIds: number;
}): boolean {
  if (!visitor.userAgent || visitor.ip === 'unknown' || googleNetworkLabel(visitor.ip)) return false;
  return visitor.priorClickIds >= REPEAT_NOTICE_PRIOR_CLICK_IDS;
}

// ---- IP exclusion plan --------------------------------------------------------------
// The repeat clicker of autumn 2026 uses three browsers that no other visitor in the log
// uses, all behind one home line whose address changes about weekly. The plan lists the
// line's current address for exclusion in Google Ads and releases the old ones, because
// the provider hands those to other subscribers. VPN addresses are listed for a shorter
// time; a new visit through the same one starts the count again.

export function watchedDevice(userAgent: string | null): string | null {
  if (!userAgent) return null;
  if (/Android/.test(userAgent) && /\bOPR\//.test(userAgent)) return 'Opera / Android';
  if (/iPhone|iPad/.test(userAgent) && /\bOPT\//.test(userAgent)) return 'Opera / iOS';
  if (/Windows NT 6\.1/.test(userAgent) && /Firefox\/115\./.test(userAgent)) return 'Firefox 115 / Windows 7';
  return null;
}

// The same iPhone also arrives with plain Safari 26.6.1, on the addresses Opera uses. Other
// people have that version too, so it counts only on a fixed line and from the second click.
const COMPANION_MIN_CLICKS = 2;

export function companionDevice(userAgent: string | null): string | null {
  return userAgent && /iPhone/.test(userAgent) && /Version\/26\.6\.1 Mobile\/\S+ Safari\/[\d.]+$/.test(userAgent)
    ? 'Safari 26.6.1 / iOS' : null;
}

export type NetworkKind = 'residential' | 'business' | 'mobile' | 'other' | 'unknown';

// From the registry (RDAP) network name and remarks. Mobile carriers put thousands of
// customers behind one address, so only fixed lines (a home or a company) are excluded.
export function networkKind(name: string | null, remarks: string | null): NetworkKind {
  if (!name && !remarks) return 'unknown';
  const text = `${name ?? ''} ${remarks ?? ''}`;
  // RO-DIALOG is Orange Romania's older block: a carrier, although its name does not say so.
  if (/mobile|\bAPN\b|\b[45]G\b|GSM|RO-DIALOG/i.test(text)) return 'mobile';
  if (/residential/i.test(text)) return 'residential';
  if (/business/i.test(text)) return 'business';
  return 'other';
}

export type WatchedIp = {
  ip: string;
  devices: string[];
  distinct_click_ids: number;
  first_ts: string;
  last_ts: string;
};

// Addresses used by a watched device, in any country, most recent first.
export function watchedIps(
  rows: ClickRow[],
  options: { device?: (userAgent: string | null) => string | null; minClicks?: number } = {},
): WatchedIp[] {
  const deviceOf = options.device ?? watchedDevice;
  const groups = new Map<string, { devices: Set<string>; clickIds: Set<string>; first: number; last: number }>();
  for (const row of rows) {
    const device = deviceOf(row.user_agent);
    const time = new Date(row.ts).getTime();
    if (!device || !row.ip || ipv4ToInt(row.ip) === null || googleNetworkLabel(row.ip) || !Number.isFinite(time)) continue;
    const group = groups.get(row.ip) ?? { devices: new Set(), clickIds: new Set(), first: time, last: time };
    group.devices.add(device);
    group.clickIds.add(row.click_id ?? '');
    group.first = Math.min(group.first, time);
    group.last = Math.max(group.last, time);
    groups.set(row.ip, group);
  }
  return [...groups.entries()]
    .filter(([, group]) => group.clickIds.size >= (options.minClicks ?? 1))
    .sort((a, b) => b[1].last - a[1].last)
    .map(([ip, group]) => ({
      ip,
      devices: [...group.devices].sort(),
      distinct_click_ids: group.clickIds.size,
      first_ts: new Date(group.first).toISOString(),
      last_ts: new Date(group.last).toISOString(),
    }));
}

export function companionIps(rows: ClickRow[]): WatchedIp[] {
  return watchedIps(rows, { device: companionDevice, minClicks: COMPANION_MIN_CLICKS });
}

export type IpExclusionPlan = {
  active: WatchedIp[];
  expired: WatchedIp[];
  skipped: (WatchedIp & { reason: NetworkKind })[];
};

// active = fixed line seen within `activeDays`, or VPN / data centre seen within `vpnDays`;
// expired = the same, but older. Mobile carriers and unnamed networks are skipped, and so
// are VPNs when `vpnDays` is not given.
export function ipExclusionPlan(
  ips: WatchedIp[],
  kinds: Record<string, NetworkKind>,
  options: { now: Date; activeDays?: number; vpnDays?: number },
): IpExclusionPlan {
  const plan: IpExclusionPlan = { active: [], expired: [], skipped: [] };
  for (const entry of ips) {
    const kind = kinds[entry.ip] ?? 'unknown';
    const days = kind === 'residential' || kind === 'business' ? (options.activeDays ?? 14)
      : kind === 'other' ? options.vpnDays : undefined;
    if (days === undefined) plan.skipped.push({ ...entry, reason: kind });
    else if (options.now.getTime() - new Date(entry.last_ts).getTime() <= days * 86_400_000) plan.active.push(entry);
    else plan.expired.push(entry);
  }
  return plan;
}

// ---- Repeat entries from one address ------------------------------------------------
// Whatever the browser: three different ad clicks from one address within an hour put that
// address on the exclusion list.

const REPEAT_ENTRY_WINDOW_MS = 60 * 60 * 1000;
const REPEAT_ENTRY_MIN_CLICKS = 3;

// Addresses with such an hour, most recent first; first_ts/last_ts are the latest one.
// Google's own networks are left out (real visitors share them). IPv4 only, the form in
// which the Google Ads script compares addresses.
export function repeatEntryIps(rows: ClickRow[]): WatchedIp[] {
  const groups = new Map<string, { devices: Set<string>; firstSeen: Map<string, number> }>();
  for (const row of rows) {
    const time = new Date(row.ts).getTime();
    if (!row.ip || !row.click_id || ipv4ToInt(row.ip) === null || googleNetworkLabel(row.ip) || !Number.isFinite(time)) continue;
    const group = groups.get(row.ip) ?? { devices: new Set(), firstSeen: new Map() };
    if (row.user_agent) group.devices.add(browserName(row.user_agent));
    // A reloaded page logs the same click id again; only its first visit is an entry.
    group.firstSeen.set(row.click_id, Math.min(group.firstSeen.get(row.click_id) ?? time, time));
    groups.set(row.ip, group);
  }

  const found: WatchedIp[] = [];
  for (const [ip, group] of groups) {
    const times = [...group.firstSeen.values()].sort((a, b) => a - b);
    for (let end = times.length - 1; end >= REPEAT_ENTRY_MIN_CLICKS - 1; end--) {
      const start = times[end - REPEAT_ENTRY_MIN_CLICKS + 1];
      if (times[end] - start > REPEAT_ENTRY_WINDOW_MS) continue;
      found.push({
        ip,
        devices: [...group.devices].sort(),
        distinct_click_ids: times.length,
        first_ts: new Date(start).toISOString(),
        last_ts: new Date(times[end]).toISOString(),
      });
      break;
    }
  }
  return found.sort((a, b) => b.last_ts.localeCompare(a.last_ts));
}

// Adds the repeat entries to the watched-browser plan. Fixed lines and data centres stay
// excluded for `activeDays`. A mobile carrier's address (or one the registry does not name)
// is shared by many drivers, so it is released after `sharedDays`.
export function withRepeatEntries(
  plan: IpExclusionPlan,
  repeats: WatchedIp[],
  kinds: Record<string, NetworkKind>,
  options: { now: Date; activeDays?: number; sharedDays?: number },
): IpExclusionPlan {
  const active = [...plan.active];
  const expired = [...plan.expired];
  for (const entry of repeats) {
    const kind = kinds[entry.ip] ?? 'unknown';
    const days = kind === 'mobile' || kind === 'unknown' ? (options.sharedDays ?? 1) : (options.activeDays ?? 14);
    const recent = options.now.getTime() - new Date(entry.last_ts).getTime() <= days * 86_400_000;
    const list = recent ? active : expired;
    if (!list.some(({ ip }) => ip === entry.ip)) list.push(entry);
  }
  const activeIps = new Set(active.map(({ ip }) => ip));
  const released = expired.filter(({ ip }) => !activeIps.has(ip));
  const listed = new Set([...activeIps, ...released.map(({ ip }) => ip)]);
  return { active, expired: released, skipped: plan.skipped.filter(({ ip }) => !listed.has(ip)) };
}

// Puts one plan over another: an address active in either is active.
export function mergePlans(...plans: IpExclusionPlan[]): IpExclusionPlan {
  const unique = <T extends { ip: string }>(entries: T[], taken: Set<string>) => entries.filter(({ ip }) => {
    if (taken.has(ip)) return false;
    taken.add(ip);
    return true;
  });
  const taken = new Set<string>();
  const active = unique(plans.flatMap((plan) => plan.active), taken);
  const expired = unique(plans.flatMap((plan) => plan.expired), taken);
  return { active, expired, skipped: unique(plans.flatMap((plan) => plan.skipped), taken) };
}

// Addresses excluded by hand until a date, then released like the others.
export function pinnedPlan(pinned: Record<string, string>, now: Date): IpExclusionPlan {
  const plan: IpExclusionPlan = { active: [], expired: [], skipped: [] };
  for (const [ip, until] of Object.entries(pinned)) {
    const entry = { ip, devices: [], distinct_click_ids: 0, first_ts: '', last_ts: '' };
    (now < new Date(until) ? plan.active : plan.expired).push(entry);
  }
  return plan;
}

// ---- Call taps ----------------------------------------------------------------------
// A tap on a phone or WhatsApp link, sent by the page to /api/call-tap. Logged next to the
// ad clicks, so the share of ad visits that try to call is known without cookies. A tap is
// not a connected or answered call.

export type CallTap = {
  kind: 'tel' | 'whatsapp';
  click_id: string | null;
  page_path: string | null;
  cta: string | null;
};

export function normalizeCallTap(body: unknown): CallTap | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { kind, id, path, cta } = body as Record<string, unknown>;
  if (kind !== 'tel' && kind !== 'whatsapp') return null;
  return {
    kind,
    click_id: isClickId(id) ? id : null,
    page_path: typeof path === 'string' && /^\/[A-Za-z0-9\-_/]{0,200}$/.test(path) ? path : null,
    cta: typeof cta === 'string' && /^[a-z0-9-]{1,40}$/.test(cta) ? cta : null,
  };
}
