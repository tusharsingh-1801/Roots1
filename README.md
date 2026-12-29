# ROOTS

Personal AI, Automations and Personal Space share a single welcome screen in this first build. The screen is informational. No account, network API or database is required.

## Local development

Use Node.js 24 and npm. Run `npm ci` and then `npm start`. Open the project in an Expo client compatible with SDK 58, or run `npm run web` for a browser preview.

## Checks

- Run `npm run typecheck` for strict TypeScript checking.
- Run `npx expo export --platform android` to bundle the Android app.
- Open the root route and check that all three areas and the preview notice are visible. On smaller screens, scroll to the notice.

## Project structure

- `app/_layout.tsx` defines the Expo Router stack.
- `app/index.tsx` renders the welcome screen.
- `app.json` defines the app name and deep link scheme.

The optional API origin in `.env.example` is reserved for future integration. Treat every EXPO_PUBLIC_ value as public. Keep PostgreSQL credentials and private API keys on the server.
