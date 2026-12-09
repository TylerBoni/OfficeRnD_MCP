import assert from 'node:assert/strict';
import test from 'node:test';
import { clientConfig } from './config.mjs';
const credentials =
  'OFFICERND_CLIENT_ID=id\r\nOFFICERND_ORG=test-org\nOFFICERND_CLIENT_SECRET=a$="y"\nOFFICERND_SCOPES=old';
test('preserves literal credentials and imports quoted scope overrides', () => {
  const cfg = clientConfig(credentials, 'OFFICERND_SCOPES="old new old"');
  assert.equal(cfg.clientSecret, 'a$="y"');
  assert.deepEqual(cfg.scopes, ['old', 'new']);
});
test('missing app, org or scope fails closed', () => {
  assert.throws(() => clientConfig('', credentials));
  assert.throws(() => clientConfig(credentials, ''));
  assert.throws(() => clientConfig(credentials.replace('test-org', 'x/y'), credentials));
});
