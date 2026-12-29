import test from 'node:test';
import assert from 'node:assert/strict';
import { rootCertificates } from 'node:tls';
import { listener, databaseTLS } from './config.js';

test('default loopback and container port override', () => {
  assert.deepEqual(listener({}), { host: '127.0.0.1', port: 3000 });
  assert.deepEqual(listener({ HOST: '0.0.0.0', PORT: '10000' }), { host: '0.0.0.0', port: 10000 });
  assert.throws(() => listener({ PORT: '0' }));
});

test('hosted CA keeps TLS verification enabled and rejects missing or malformed input', () => {
  const ca = rootCertificates[0];
  assert.deepEqual(databaseTLS({ PROJECT_CA_CERT: ca }), { ca: ca.trim(), rejectUnauthorized: true });
  assert.deepEqual(databaseTLS({ PROJECT_CA_CERT: Buffer.from(ca).toString('base64') }),
    { ca, rejectUnauthorized: true });
  assert.throws(() => databaseTLS({}));
  assert.throws(() => databaseTLS({ PROJECT_CA_CERT: 'invalid' }));
});
