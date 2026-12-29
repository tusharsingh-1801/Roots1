# ROOTS

Personal AI, Automations and Personal Space each open from the welcome screen. Expandable examples use local state only. No account, network API or database is required.

## Local development

Use Node.js 24 and npm. Run `npm ci` and then `npm start`. Open the project in an Expo client compatible with SDK 58, or run `npm run web` for a browser preview.

## Checks

- Run `npm run typecheck` for strict TypeScript checking.
- Run `npx expo export --platform android` to bundle the Android app.
- Open the root route and check that all three areas and the preview notice are visible. Open each area, expand and collapse the second example, then return Home. Test /personal-space directly with an index.html fallback and confirm Home returns to /.

## Project structure

- `app/_layout.tsx` defines the Expo Router stack.
- `app/index.tsx` renders the welcome screen.
- `src/ui/` contains shared layout, palette, spacing and typography.
- `src/features/areas/` contains the area catalog and reusable example screen.
- `app.json` defines the app name and deep link scheme.

The optional API origin in `.env.example` is reserved for future integration. Treat every EXPO_PUBLIC_ value as public. Keep PostgreSQL credentials and private API keys on the server.

## Optional API

See [server setup](server/README.md). The preview works offline. The profile is protected. Examples stay public.

## Hosted sign-in

The adapter targets Auth0 Universal Login with a public client, authorization code flow and PKCE. Enable email registration and the google-oauth2 connection. Configure a dedicated API audience with RFC 9068 access tokens (RS256, at+jwt) and a lifetime up to one hour. Match the server issuer, JWKS and audience. Use separate native and SPA clients per build. No client secrets belong in Expo.

Set the four public variables in .env.example via a local .env. AUTH_DOMAIN uses the host only. For web, set the API URL to the app HTTPS origin, proxy /v1 to the server, allow the exact web origin for token exchange, and register the origin plus /callback as a callback URL. Serve the app shell for /callback including query strings. For native, register roots1://callback and rebuild a development client with the configured scheme and SecureStore.

On Home, choose Log in or Create an account. After authentication select Profile, save a display name and log out. Logout clears the app session on that device only. Native sessions use SecureStore and are revalidated at startup. Web sessions stay in memory. Expiry requires another login. Without configuration, sign-in buttons stay disabled and examples remain available.
