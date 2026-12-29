# ROOTS API

Run from this directory with Node 24. Use `npm ci` and `npm test`. The test uses ephemeral PGlite and disposable signing keys. It never contacts Aiven.

## Database

Migrations 001.sql and 002.sql were applied to the ROOTS Aiven defaultdb. On a fresh database only, run both once in order as the schema owner. The migration deliberately fails on a name collision.

Create a dedicated login through your database administrator. For a login named roots_api, the owner can grant the following minimum application privileges on the target database.

```sql
GRANT USAGE ON SCHEMA roots TO roots_api;
GRANT SELECT, INSERT ON roots.users TO roots_api;
GRANT UPDATE (display_name) ON roots.users TO roots_api;
GRANT SELECT ON roots.permissions TO roots_api;
```

## Configuration

Copy .env.example to .env locally or inject secrets at runtime. Supply the Aiven host, port, database, runtime login and password. PG_CA_PATH points to the Aiven CA file outside the repository. Keep credentials out of Expo. Rotate previously shared administrator credentials before connecting production traffic.

Set AUTH_ISSUER to the exact HTTPS issuer and AUTH_JWKS_URL to its trusted HTTPS public key endpoint. Use a dedicated AUTH_AUDIENCE. The provider must issue RS256 access tokens with type at+jwt, subject, issued-at and expiry. Tokens older than one hour are rejected. No identity provider is provisioned by this repository.

Start with `npm start`. The listener binds to loopback. Use a TLS reverse proxy for external access. The default rate limit is per connection IP, so configure proxy limits before multi-user deployment.

## Routes

- GET /health checks table access without reading account rows.
- POST /v1/session registers a verified issuer and subject once. It does not issue tokens.
- GET /v1/me returns the current account ID and explicitly granted permissions.

Both /v1 routes require a bearer token. There is no client permission editor. Future action endpoints must check grants on the server for each request. No automation executor is enabled.

PUT /v1/profile accepts a JSON object with displayName (1–80 characters) and updates only the authenticated account. The API requires an access token, never a raw Google ID token. For web, serve /v1 on the same HTTPS origin as the app via the reverse proxy.
