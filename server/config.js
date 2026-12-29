import { readFileSync } from 'node:fs';
import { X509Certificate } from 'node:crypto';

export function databaseTLS(env) {
  const supplied = env.PROJECT_CA_CERT?.trim();
  const ca = supplied
    ? (supplied.startsWith('-----BEGIN CERTIFICATE-----') ? supplied : Buffer.from(supplied, 'base64').toString('utf8'))
    : env.PG_CA_PATH && readFileSync(env.PG_CA_PATH, 'utf8');
  if (!ca || !new X509Certificate(ca).ca) throw new Error('Valid PostgreSQL CA required');
  return { ca, rejectUnauthorized: true };
}

export function listener(env) {
  const host = env.HOST || '127.0.0.1';
  const port = Number(env.PORT || 3000);
  if (!['127.0.0.1', '0.0.0.0'].includes(host) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid listener');
  }
  return { host, port };
}
