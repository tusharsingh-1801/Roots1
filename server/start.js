import { readFileSync } from 'node:fs';
import pg from 'pg';
import { createRemoteJWKSet } from 'jose';
import { buildApi } from './api.js';

function required(key) {
  const value = process.env[key]?.trim();
  if (!value) throw new Error('Missing ' + key);
  return value;
}

function https(key) {
  const value = required(key);
  if (new URL(value).protocol !== 'https:') throw new Error('HTTPS required for ' + key);
  return value;
}

const user = required('PGUSER');
if (user === 'avnadmin' || user === 'postgres') throw new Error('Use a dedicated runtime role');
const db = new pg.Pool({
  host: required('PGHOST'), port: Number(required('PGPORT')), database: required('PGDATABASE'),
  user, password: required('PGPASSWORD'),
  ssl: { ca: readFileSync(required('PG_CA_PATH'), 'utf8'), rejectUnauthorized: true },
  max: 5, connectionTimeoutMillis: 5000, query_timeout: 8000,
});
const api = buildApi({
  db, issuer: https('AUTH_ISSUER'), audience: required('AUTH_AUDIENCE'),
  keys: createRemoteJWKSet(new URL(https('AUTH_JWKS_URL'))),
});
api.addHook('onClose', () => db.end());
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => api.close());
await api.listen({ host: '127.0.0.1', port: Number(process.env.PORT || 3000) });
