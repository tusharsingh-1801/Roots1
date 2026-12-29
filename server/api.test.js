import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { SignJWT, generateKeyPair } from 'jose';
import { buildApi } from './api.js';

test('migration, authenticated session and permission isolation', async t => {
  const db = new PGlite();
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const issuer = 'https://example.test';
  const audience = 'roots';
  const api = buildApi({ db, keys: publicKey, issuer, audience });
  t.after(async () => { await api.close(); await db.close(); });
  const call = (token, method = 'GET', url = '/v1/me') =>
    api.inject({ method, url, headers: token ? { authorization: 'Bearer ' + token } : {} });
  const sign = (sub, aud = audience, exp = '5m') =>
    new SignJWT({ sub }).setProtectedHeader({ alg: 'RS256', typ: 'at+jwt' })
      .setIssuedAt().setIssuer(issuer).setAudience(aud).setExpirationTime(exp).sign(privateKey);
  assert.equal((await call(null, 'GET', '/health')).statusCode, 503);
  await db.exec(readFileSync(new URL('./001.sql', import.meta.url), 'utf8'));
  await db.exec(readFileSync(new URL('./002.sql', import.meta.url), 'utf8'));
  assert.equal((await call(null, 'GET', '/health')).statusCode, 200);
  for (const token of [null, 'invalid', await sign('a','other'), await sign('a', audience, 1)]) {
    assert.equal((await call(token)).statusCode, 401);
  }
  const a = await sign('a'), b = await sign('b');
  assert.equal((await call(a)).statusCode, 404);
  for (const token of [a,a,b]) assert.equal((await call(token, 'POST', '/v1/session')).statusCode, 200);
  const { id, permissions } = (await call(a)).json();
  assert.deepEqual(permissions, []);
  const save = displayName => api.inject({ method: 'PUT', url: '/v1/profile',
    headers: { authorization: 'Bearer ' + a }, payload: { displayName, subject: 'b' } });
  assert.equal((await save('  ')).statusCode, 400);
  assert.equal((await save('x'.repeat(81))).statusCode, 400);
  assert.equal((await save('  Sam  ')).statusCode, 200);
  assert.equal((await call(a)).json().displayName, 'Sam');
  assert.equal((await call(b)).json().displayName, null);
  await db.query("INSERT INTO roots.permissions(user_id,capability,granted) VALUES ($1,'notes.read',true),($1,'notes.write',false)", [id]);
  assert.deepEqual((await call(a)).json().permissions, ['notes.read']);
  assert.notEqual((await call(b)).json().id, id);
  assert.deepEqual((await call(b,'GET','/v1/me?id=' + id)).json().permissions, []);
});
