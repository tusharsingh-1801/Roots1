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

See [server setup](server/README.md). The preview works offline. The session helper in `src/api/session.ts` is reserved for the sign-in flow. Only configure EXPO_PUBLIC_API_URL with the trusted HTTPS API origin.
