import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesKeyHash } from '../src/lib/key-hash.ts';

// SHA-256("abc"), the standard test vector.
const ABC = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';

test('matchesKeyHash: accepts only the key whose SHA-256 is the stored hash', () => {
  assert.equal(matchesKeyHash('abc', ABC), true);
  assert.equal(matchesKeyHash('abc', ABC.toUpperCase()), true);
  assert.equal(matchesKeyHash('abd', ABC), false);
  assert.equal(matchesKeyHash('abc ', ABC), false);
});

test('matchesKeyHash: a missing key or a malformed stored hash never matches', () => {
  assert.equal(matchesKeyHash(null, ABC), false);
  assert.equal(matchesKeyHash('', ABC), false);
  assert.equal(matchesKeyHash('abc', ''), false);
  assert.equal(matchesKeyHash('abc', 'not-a-hash'), false);
  // The hash itself must not work as a key.
  assert.equal(matchesKeyHash(ABC, ABC), false);
});
