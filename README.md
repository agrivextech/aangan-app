# aangan-app

Aangan for Android: tables, orders, kitchen, bills and the day's numbers, for the people who run the floor.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you start.

## Run locally

1. Start `aangan-api` on port 3000.
2. `cp .env.example .env.local` and set the API address.
3. `npm install`
4. `npm run android` with an emulator open or a phone on USB. This needs Android Studio.

`npm run web` opens a preview in the browser. It is for checking layouts only; the app ships on Android.

After the API contract changes, run `npm run api:types`.

## Check before a merge

`npm run check` runs formatting, lint, types and tests.
