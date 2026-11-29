import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clientIp, ipExclusionPlan, isClickId, networkKind, shouldShowRepeatNotice, watchedDevice, watchedIps,
} from '../src/lib/ads-report.ts';

const OPERA_ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36 OPR/104.0.0.0';
const OPERA_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1 OPT/6.8.2';
const FIREFOX_WIN7 = 'Mozilla/5.0 (Windows NT 6.1; Win64; x64; rv:109.0) Gecko/20100101 Firefox/115.0';
const FIREFOX_WIN10 = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/115.0';
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36';
const SAFARI_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6.1 Mobile/15E148 Safari/604.1';

const row = (ts, clickId, ip, userAgent, country = 'RO') => ({ ts, click_id: clickId, ip, user_agent: userAgent, country });

test('clientIp: first forwarded address, then x-real-ip, else unknown', () => {
  assert.equal(clientIp('82.77.77.253, 76.76.21.21', '10.0.0.1'), '82.77.77.253');
  assert.equal(clientIp(null, ' 86.125.197.209 '), '86.125.197.209');
  assert.equal(clientIp(null, null), 'unknown');
  assert.equal(clientIp('', null), 'unknown');
});

test('isClickId: accepts real and test ids, rejects anything that is not an id', () => {
  assert.equal(isClickId('EAIaIQobChMI4aW45IHolwMVcKODBx2cuiyMEAAYASAAEgIOn_D_BwE'), true);
  assert.equal(isClickId('TEST-MIHAI'), true);
  assert.equal(isClickId(''), false);
  assert.equal(isClickId('a b'), false);
  assert.equal(isClickId("x'; DROP TABLE ads_clicks;--"), false);
  assert.equal(isClickId('a'.repeat(300)), false);
  assert.equal(isClickId(undefined), false);
  assert.equal(isClickId(42), false);
});

test('shouldShowRepeatNotice: shown from the third ad click on the same connection and browser', () => {
  const visitor = { ip: '82.77.77.253', userAgent: OPERA_IOS };
  assert.equal(shouldShowRepeatNotice({ ...visitor, priorClickIds: 0 }), false);
  assert.equal(shouldShowRepeatNotice({ ...visitor, priorClickIds: 1 }), false);
  assert.equal(shouldShowRepeatNotice({ ...visitor, priorClickIds: 2 }), true);
  assert.equal(shouldShowRepeatNotice({ ...visitor, priorClickIds: 9 }), true);
});

test('shouldShowRepeatNotice: never for Google proxies or unidentified visitors', () => {
  // Chrome's prefetch proxy puts many real visitors behind one address.
  assert.equal(shouldShowRepeatNotice({ ip: '162.120.187.80', userAgent: CHROME_ANDROID, priorClickIds: 9 }), false);
  assert.equal(shouldShowRepeatNotice({ ip: 'unknown', userAgent: CHROME_ANDROID, priorClickIds: 9 }), false);
  assert.equal(shouldShowRepeatNotice({ ip: '82.77.77.253', userAgent: '', priorClickIds: 9 }), false);
  assert.equal(shouldShowRepeatNotice({ ip: '82.77.77.253', userAgent: null, priorClickIds: 9 }), false);
});

test('watchedDevice: only the three signatures of the repeat clicker', () => {
  assert.equal(watchedDevice(OPERA_ANDROID), 'Opera / Android');
  assert.equal(watchedDevice(OPERA_IOS), 'Opera / iOS');
  assert.equal(watchedDevice(FIREFOX_WIN7), 'Firefox 115 / Windows 7');
  assert.equal(watchedDevice(FIREFOX_WIN10), null);
  assert.equal(watchedDevice(CHROME_ANDROID), null);
  assert.equal(watchedDevice(SAFARI_IOS), null);
  assert.equal(watchedDevice(null), null);
});

test('networkKind: tells fixed lines (home, business) from mobile carriers and data centres', () => {
  assert.equal(networkKind('RO-RESIDENTIAL', 'RCS & RDS Residential CGN City: Sibiu INFRA-AW'), 'residential');
  assert.equal(networkKind('RO-ORANGE-APN', 'Orange Romania Mobile Internet'), 'mobile');
  assert.equal(networkKind('RO-ORANGE-4G', 'Orange Romania Mobile Internet'), 'mobile');
  assert.equal(networkKind('M247-Europe-SRL', 'M247 Europe SRL Romania Infrastructure'), 'other');
  assert.equal(networkKind('RO-RCS-RDS', 'RCS & RDS Business City: Sibiu INFRA-AW'), 'business');
  assert.equal(networkKind(null, null), 'unknown');
});

test('watchedIps: one summary per home-country address used by a watched device', () => {
  const rows = [
    row('2026-11-21T15:51:00Z', 'w1', '82.77.77.253', FIREFOX_WIN7),
    row('2026-11-21T16:02:00Z', 'w2', '82.77.77.253', FIREFOX_WIN7),
    row('2026-11-21T16:02:30Z', 'w2', '82.77.77.253', FIREFOX_WIN7), // same click logged twice
    row('2026-11-22T16:06:00Z', 'a1', '82.77.77.253', OPERA_ANDROID),
    row('2026-11-22T20:02:00Z', 's1', '82.77.77.253', SAFARI_IOS), // not a watched device
    row('2026-11-29T11:17:00Z', 'i1', '86.125.197.209', OPERA_IOS),
    row('2026-11-24T18:02:00Z', 'a2', '45.86.86.150', OPERA_ANDROID, 'MD'), // VPN abroad
    row('2026-11-24T17:03:00Z', 'a3', '162.120.187.80', OPERA_ANDROID), // Google proxy
    row('2026-11-25T12:37:00Z', 'c1', '5.2.215.168', CHROME_ANDROID),
    row('2026-11-25T12:40:00Z', 'x1', null, OPERA_IOS),
  ];
  assert.deepEqual(watchedIps(rows), [
    {
      ip: '86.125.197.209', devices: ['Opera / iOS'], distinct_click_ids: 1,
      first_ts: '2026-11-29T11:17:00.000Z', last_ts: '2026-11-29T11:17:00.000Z',
    },
    {
      ip: '82.77.77.253', devices: ['Firefox 115 / Windows 7', 'Opera / Android'], distinct_click_ids: 3,
      first_ts: '2026-11-21T15:51:00.000Z', last_ts: '2026-11-22T16:06:00.000Z',
    },
  ]);
});

test('ipExclusionPlan: recent fixed lines are excluded, old ones released, the rest skipped', () => {
  const ip = (address, lastTs) => ({
    ip: address, devices: ['Opera / iOS'], distinct_click_ids: 1, first_ts: lastTs, last_ts: lastTs,
  });
  const ips = [
    ip('86.125.197.209', '2026-11-29T11:17:00.000Z'), // today, a company's line
    ip('82.77.77.253', '2026-11-15T20:00:00.000Z'), // exactly 14 days ago: still active
    ip('82.76.153.146', '2026-11-15T19:59:59.000Z'), // one second older: released
    ip('93.122.251.155', '2026-11-29T15:03:00.000Z'), // mobile carrier
    ip('188.213.242.20', '2026-11-28T10:00:00.000Z'), // data centre
    ip('86.123.229.219', '2026-11-28T10:00:00.000Z'), // registry lookup failed
  ];
  const kinds = {
    '86.125.197.209': 'business',
    '82.77.77.253': 'residential',
    '82.76.153.146': 'residential',
    '93.122.251.155': 'mobile',
    '188.213.242.20': 'other',
  };
  const plan = ipExclusionPlan(ips, kinds, { now: new Date('2026-11-29T20:00:00Z') });
  assert.deepEqual(plan.active.map((entry) => entry.ip), ['86.125.197.209', '82.77.77.253']);
  assert.deepEqual(plan.expired.map((entry) => entry.ip), ['82.76.153.146']);
  assert.deepEqual(plan.skipped.map((entry) => [entry.ip, entry.reason]), [
    ['93.122.251.155', 'mobile'],
    ['188.213.242.20', 'other'],
    ['86.123.229.219', 'unknown'],
  ]);
});
