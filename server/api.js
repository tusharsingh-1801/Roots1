import Fastify from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { jwtVerify } from 'jose';

export function buildApi({ db, keys, issuer, audience }) {
  if (!issuer || !audience || !keys || !db) throw new Error('Missing API configuration');
  const api = Fastify({ bodyLimit: 4096 });
  api.register(rateLimit, { max: 60, timeWindow: '1 minute' });
  api.setErrorHandler((error, request, reply) => {
    const code = error.statusCode;
    if (code >= 400 && code < 500) return reply.code(code).send({ error: 'Request rejected' });
    return reply.code(503).send({ error: 'Service unavailable' });
  });

  api.get('/health', async () => {
    await db.query('SELECT u.id, u.display_name, p.granted FROM roots.users u JOIN roots.permissions p ON p.user_id=u.id LIMIT 0');
    return { ok: true };
  });

  api.addHook('onSend', async (request, reply, payload) => {
    reply.header('Cache-Control', 'no-store');
    return payload;
  });

  api.register(async routes => {
    routes.decorateRequest('identity', null);
    routes.addHook('onRequest', async (req, reply) => {
      const token = /^Bearer ([^ ]+)$/i.exec(req.headers.authorization ?? '')?.[1];
      try {
        if (!token) throw new Error();
        const { payload } = await jwtVerify(token, keys, {
          issuer, audience, algorithms: ['RS256'], typ: 'at+jwt',
          requiredClaims: ['exp', 'sub', 'iat'], maxTokenAge: '1h',
        });
        if (typeof payload.sub !== 'string' || !payload.sub.trim() || payload.sub.length > 255) throw new Error();
        req.identity = [issuer, payload.sub];
      } catch {
        return reply.code(401).header('WWW-Authenticate', 'Bearer').send({ error: 'Unauthorized' });
      }
    });

    routes.post('/session', async req => {
      await db.query('INSERT INTO roots.users (issuer, subject) VALUES ($1,$2) ON CONFLICT DO NOTHING', req.identity);
      return { ready: true };
    });

    routes.put('/profile', async (req, reply) => {
      const name = req.body?.displayName;
      if (typeof name !== 'string' || !name.trim() || name.length > 80 || /[\x00-\x1f]/.test(name)) {
        return reply.code(400).send({ error: 'Invalid display name' });
      }
      const { rows } = await db.query(
        'UPDATE roots.users SET display_name=$3 WHERE issuer=$1 AND subject=$2 RETURNING display_name',
        [...req.identity, name.trim()]);
      if (!rows.length) return reply.code(404).send({ error: 'Start a session first' });
      return { displayName: rows[0].display_name };
    });

    routes.get('/me', async (req, reply) => {
      const { rows } = await db.query(
        `SELECT u.id, u.display_name, p.capability FROM roots.users u
         LEFT JOIN roots.permissions p ON p.user_id=u.id AND p.granted
         WHERE u.issuer=$1 AND u.subject=$2 ORDER BY p.capability`, req.identity);
      if (!rows.length) return reply.code(404).send({ error: 'Start a session first' });
      return { id: rows[0].id, displayName: rows[0].display_name, permissions: rows.map(row => row.capability).filter(Boolean) };
    });
  }, { prefix: '/v1' });
  return api;
}
