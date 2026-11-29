import { createHash, timingSafeEqual } from 'node:crypto';

// Checks an access key against the SHA-256 of the expected key. Only the hash is kept in
// the source, so a key can be issued without a hosting environment variable; the key must
// be long and random, because the hash is visible to anyone who can read the code.
export function matchesKeyHash(key: string | null, expectedSha256Hex: string): boolean {
  if (!key || !/^[0-9a-f]{64}$/i.test(expectedSha256Hex)) return false;
  const actual = createHash('sha256').update(key, 'utf8').digest();
  return timingSafeEqual(actual, Buffer.from(expectedSha256Hex, 'hex'));
}
