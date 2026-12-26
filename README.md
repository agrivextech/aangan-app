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

## App lock

A signed-in app opens straight away, so nobody unlocks it between tables; the phone's own screen lock guards it. A fingerprint is asked for when someone comes back after ending their shift, and when they clock in or out.

Under More, a phone can also ask every time the app opens and after a minute away. That suits an owner's phone, which shows sales and reports. Android checks the fingerprint or face: the app only hears yes or no, and never stores either. Anyone whose fingerprint is saved on the phone can open the app, so it does not prove who is at work.

## Ending a shift

End shift, under More, signs out but keeps the sign-in on the phone for 30 days, encrypted with a key Android releases only for a fingerprint or face. The password is never stored. Adding a fingerprint to the phone, changing the password or turning the account off ends it. Remove from this phone deletes it, and so does signing in with a password. Phones without a fingerprint reader or secure face unlock offer only that.

It is meant for a person's own phone: Android says that a saved fingerprint matched, not whose it was. Shared tablets should use Remove from this phone.

## Clocking in

Staff clock in and out under More, Attendance, once a manager turns it on for the branch. The app asks for the phone's fingerprint, face or PIN, reads where the phone is and which Wi-Fi it is on, and the API decides. Only the API's clock counts, so it needs a connection.

- A manager sets a branch up standing in the café: save the place, add the Wi-Fi, turn it on. Being on the café Wi-Fi is enough by itself. Otherwise the phone has to be near the café, unless the branch allows the Wi-Fi only.
- Each person has one phone. The first counts at once; another one, or a phone someone else also clocks in on, waits for a manager.
- Android tells the app when another app makes up the location, and the API refuses those. A modified phone can still lie about its place or its Wi-Fi, so this makes cheating hard, not impossible. An attendance machine is stricter.

Location is read only while clocking in or setting a branch up, never in the background, and the API keeps only the distance and the Wi-Fi's name.

## Alerts on a locked phone

Alerts reach a closed app through Firebase. Without it everything else works and alerts show inside the app only.

1. Create a Firebase project with an Android app named `com.agrivextech.aangan`.
2. Put its `google-services.json` in this folder. Git ignores it.
3. Give `aangan-api` the service account key as `FIREBASE_SERVICE_ACCOUNT`.

Each phone picks its alerts under More. Kitchen tickets start off for people who also take orders, and everything else starts on. With the app open, guests waiting, food ready, new kitchen tickets, web orders and web bookings chime and show a message instead.

## Hotels

A client with only a hotel gets Front desk and Housekeeping as tabs, and nothing about tables, orders or the kitchen. The branch's package decides, through `useModules`.

Any other part can be switched off by Aangan or the owner. Its tab, buttons and fetches then go away: `part` in `nav-items.ts`, `useHasPart` for a button and `usePart` for a query. `PartGate` keeps its screens from opening.

Once a branch turns its hotel on, More shows what the person may use: the front desk (who comes and goes today, check-in, guest requests), rooms to clean, and repairs with photos. A bill can be charged to a guest's room. Check-in works here when the booking is confirmed, a room is given and ready, and the ID is known; anything else is done in the back office, and the app says so.

## Receipt printers

The app prints to an ESC/POS receipt printer over Wi-Fi, cable or Bluetooth. Each phone keeps its own printer under More, Receipt printer. The code that talks to the printer is Kotlin, in `modules/receipt-printer`.

Receipts print in English letters. Nepali text is left out, because most receipt printers have no Devanagari letters.

## Build an APK

This needs JDK 17 or later and the Android SDK, with `ANDROID_HOME` set.

1. Set `EXPO_PUBLIC_API_URL` in `.env.local` to an address the phones can reach.
2. `npx expo prebuild --platform android --clean`
3. `cd android && ./gradlew assembleRelease`

The file is `android/app/build/outputs/apk/release/app-release.apk`. It is signed with the debug key, which is fine for trying it on your own phones. Google Play needs a build signed with your own key.

The `android` folder is made by step 2, so change `app.json` or `app.config.js` instead of editing it.

## Check before a merge

`npm run check` runs formatting, lint, types and tests.
