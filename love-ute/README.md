# Love, Ute

A period tracker with a painted uterus that follows your cycle and your cramps,
letters from Ute, the Hormone group chat, comfort tools, mini games, Period Points,
badges and a shareable Period Wrapped.

## Layout

- `src/` — the web app (plain HTML, CSS and JavaScript, no build step).
  `index.html` loads `core.js` (data and cycle engine), `plate.js` (the uterus
  illustration), `views.js` (Today, Calendar, daily log), `ute.js` (letters and
  group chat), `escape.js` (comfort tools and games), `analysis.js`, `more.js`
  (settings and extra screens), `wrapped.js`, `native.js` (Android-only features)
  and `main.js` (actions and start-up).
- `android/` — the Capacitor Android project that wraps the web app.
- `scripts/build-www.sh` — copies `src/` into `www/` as a complete HTML document
  for the Android build.

## Build the Android APK

Requires Node 20+, JDK 21 and the Android SDK (platform 35, build-tools 35).

```sh
cd love-ute
npm install
npm run build:android   # builds www/, syncs Capacitor, runs gradle assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

Predictions are estimates. This app is not a method of contraception and does not
replace medical advice.
