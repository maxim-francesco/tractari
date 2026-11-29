import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCallTap } from '../src/lib/ads-report.ts';

const GCLID = 'EAIaIQobChMI4aW45IHolwMVcKODBx2cuiyMEAAYASAAEgIOn_D_BwE';

test('normalizeCallTap: keeps a well-formed tap as sent', () => {
  assert.deepEqual(
    normalizeCallTap({ kind: 'tel', id: GCLID, path: '/tractari-auto-sibiu', cta: 'sticky' }),
    { kind: 'tel', click_id: GCLID, page_path: '/tractari-auto-sibiu', cta: 'sticky' },
  );
  assert.deepEqual(
    normalizeCallTap({ kind: 'whatsapp', path: '/' }),
    { kind: 'whatsapp', click_id: null, page_path: '/', cta: null },
  );
});

test('normalizeCallTap: a tap without a known kind is not a tap', () => {
  assert.equal(normalizeCallTap({ kind: 'email', path: '/' }), null);
  assert.equal(normalizeCallTap({ path: '/' }), null);
  assert.equal(normalizeCallTap(null), null);
  assert.equal(normalizeCallTap('tel'), null);
  assert.equal(normalizeCallTap([]), null);
});

test('normalizeCallTap: fields that are not what they claim are dropped, the tap is kept', () => {
  assert.deepEqual(
    normalizeCallTap({ kind: 'tel', id: "x' OR 1=1", path: 'https://evil.example/x', cta: '<script>' }),
    { kind: 'tel', click_id: null, page_path: null, cta: null },
  );
  // A query string would carry the click id a second time; only a bare path is stored.
  assert.equal(normalizeCallTap({ kind: 'tel', path: '/contact?gclid=abc' }).page_path, null);
  assert.equal(normalizeCallTap({ kind: 'tel', path: '/' + 'a'.repeat(300) }).page_path, null);
  assert.equal(normalizeCallTap({ kind: 'tel', path: '/blog/cat-costa-o-tractare-auto-in-sibiu' }).page_path, '/blog/cat-costa-o-tractare-auto-in-sibiu');
  assert.equal(normalizeCallTap({ kind: 'tel', cta: 'repeat-notice' }).cta, 'repeat-notice');
  assert.equal(normalizeCallTap({ kind: 'tel', cta: 42 }).cta, null);
});
