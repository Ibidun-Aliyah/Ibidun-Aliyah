# Love, Ute — project log

Everything discussed and decided so far, so a new session can pick up where we left off.
Newest messages are appended at the bottom under **Message log**.

---

## 1. Where things stand (as of 5 Dec 2026)

- **App name:** Love, Ute — a period tracker where your uterus ("Ute") writes you letters.
- **Current version:** 1.2 (Android `versionCode 3`), APK `LoveUte-1.2.apk` sent in chat.
- **Code:** GitHub repo `Ibidun-Aliyah/Ibidun-Aliyah`, branch `ccr-94455cb2-651tr3`, folder `love-ute/`.
- **Web version (claude.ai artifact):** https://claude.ai/artifact/ViapmMCQw1YkUnq2krdz6A
  (built from `love-ute/src/`; republished 5 Dec with Muslimah mode).
- **Platform:** plain HTML/CSS/JS (no framework) wrapped with Capacitor 9 for Android.
- **Data:** stays on the phone (localStorage). Web version also syncs to the user's private
  artifact database. Nothing is shared or sold.

## 2. What the app does (all built and tested)

**Core tracking (best of Clue + Flo, free and paid features, all free here)**
- Setup: goal (track / trying to conceive / pregnant / perimenopause), last period, cycle and
  period length, optional Muslimah mode checkbox, "Explore with demo data" button.
- Predictions with a date range, fertile window, ovulation, PMS window, late-period handling.
  Ovulation is confirmed by positive LH tests or a BBT temperature shift (3-over-6 rule).
- Daily log (the + button): flow, cramp pain 0–10, pain, mood, energy, sleep, digestion, skin,
  cravings, other symptoms, sex & drive, discharge, ovulation test, pregnancy test, exercise,
  medication, BBT, weight, water, custom tags, note. Day strip to fill in missed days.
- Calendar: logged, predicted, fertile, ovulation, PMS, bad-cramp days; "Edit period dates" mode;
  tapping a future day shows what's predicted.
- Analysis (chart icon, top right): averages, cycle history, cycle length chart, **Cramp report**
  (pain by cycle day, worst day, heat-pad minutes), health check flags (irregular, short/long
  cycles, long/heavy periods, spotting, severe recurring cramps → endometriosis/adenomyosis note,
  missed periods), symptom patterns ("headache 2–3 days before your period, 6 of 6 cycles"),
  symptoms-by-cycle-day heatmap, BBT chart, doctor report.
- More: Looks, Period Wrapped, Badges, Period Points, Muslimah mode, Mode, Cycle settings, Pill
  tracker (with reminder time), Reminders (+ calendar .ics download), Privacy & PIN (4-digit PIN,
  device-only option), Log history search, Share with partner, Your data (backup/restore JSON,
  CSV, doctor report, delete all), Learn (9 articles), Ask (AI Q&A — web only, not in APK).

**Today screen**
- The **painted anatomical uterus plate** (art-print style) replaces the cycle ring. It follows
  the real cycle: lining thickness (mm), shedding on period days, growing follicle, egg released
  at ovulation, corpus luteum after; a blossom sprig loses petals on period days.
  Tap it for the full labelled plate.
- Status ("Period · Day 4" / "Period in 16 days"), flow chips, **cramps card** (0–10 slider; the
  uterus squeezes and glows red as pain rises; 20-minute heat-pad timer calms it; painkiller check;
  doctor note at 8+), letter teaser, today's log, insights, coming up, affirmation.
- December: "Your 2026 Period Wrapped is ready" card.

**Love, Ute + Hormone GC (Ute tab)**
- Daily letter from Ute that reacts to phase, cramp level, symptoms and mood; reply chips;
  mailbox of past letters; Glow Mail delivery.
- Hormone group chat (Ute, Estrogen, Progesterone, LH, FSH); what you text is saved to the log.

**Escape tab (comfort + games)**
- "I'm not okay" button (breathing, a note from good-day you, heat pad, crisis-line note).
- Special Delivery doors (one surprise per period day), Room Service, Gold Stars, Glow Mail
  (notes to future period self).
- Mini games: Whack-a-Cramp, Pop the Bloat, Bunny Breaths (with Mochi the bunny), Snack Attack,
  Spot On (hidden ladybugs), Pun-ishment, Mochi's Garden (spend points).

**Fun layer**
- Period Points (earn for logging, letters, stars, heat pad, games; spend in Mochi's Garden).
- Puns throughout (Go With the Flow, Body Gossip, Mood Ring, Fashionably Late, Pill Pal…).
- Badges (never break like streaks; includes "2026: N periods").
- **Period Wrapped** — 5 story cards from real logs (art-print style): N periods, days bled with
  a dot per day of the year, Cramp Report, Period personality (e.g. "The Cramp Warrior"),
  Cycle stats. "Save card" → share sheet.
- **Looks** menu: Art Print (default), Night Garden, Pine & Dandy, Soft Clay, Bold Print; mood
  shortcuts; Snow Day Mode switches to a cozy look automatically on period days.

**Muslimah mode (v1.1, restyled in v1.2)** — More → Muslimah mode
- v1.2 look: "illuminated manuscript" — cream paper, emerald #1f5c55 + antique gold #b08a3a,
  eight-pointed-star (khatam) pattern bands, gold crescent, Amiri Arabic calligraphy, Hijri date
  in Arabic and English, lantern Ramadan pill, rosette dividers, qada shown as moons that fill
  gold, tasbih as a ring of 33 beads, madhhab and Hijri adjustment as pill buttons, ghusl steps
  with Arabic numerals. Code: UI section of `src/muslim.js`, styles at the end of `src/app.css`.
- Madhhab: Hanafi (3–10 days, 15 purity, nifas 40), Maliki (no minimum–15, 15, 60),
  Shafi'i (1–15, 15, 60), Hanbali (1–15, 13, 40). Counted in whole days. Shown as a guide,
  not a fatwa.
- Today card: Hijri date (Umm al-Qura, ±2 day adjustment), Ramadan countdown, status:
  hayd / istihada (past max, too early, too short) / nifas (enter birth date); ghusl due
  when hayd ends with "Ghusl done" + how-to steps.
- Ramadan qada tracker: missed fasts counted from logs, fasts owed before the app, "I fasted one
  today", undo; deadline = next Ramadan (1448 ≈ 8 Feb – 8 Mar 2027).
- Escape: "Worship you can still do" — tasbih counter (33× each), 4 du'as (Quran 2:201, 21:87,
  3:173, Ibn Majah "al-'afiyah") in Arabic + meaning; note that scholars differ on Quran recitation
  during hayd.
- Analysis: Hayd log classifying each episode.
- Notifications: ghusl reminder; "Ramadan is in 2 weeks, N qada fasts left".
- Ute's period letters add "something Allah has decreed for the daughters of Adam" (Bukhari 294).

**Android-only features (native.js)**
- Real notifications: "Ute is coming in 2 days", "Period expected today", PMS window, fertile
  window (next 3 cycles), daily pill reminder at chosen time, optional 20:30 log reminder.
- Share sheet for Wrapped cards, doctor report, backups, partner message.
- Back button, status bar colour, PIN re-lock on resume. App icon + splash = painted uterus.

## 3. Design history (what the user liked and disliked)

- Asked for cutesy, whimsical, puns; open to ladybug. Round 1 (ladybug, berry, moon, mushroom,
  sea) → disliked. Round 2 same themes hand-drawn → "hand-drawn look is fine, concept isn't".
- Round 3 concepts: **liked "Love, Ute" (uterus pen pal) and "The Hormone GC"**.
- Round 4 comfort concepts (Little Doors, Mochi, Glow Notes, Gold Stars, Hotel Uterus) → kept
  only as elements inside Love, Ute.
- Explored fruit looks (pineapple "Pine & Dandy" etc.) → kept as a Look option.
- Then: "delete everything, start afresh, functional app first (Clue + Flo features)" → built the
  functional tracker; then "improve it" → added predictions sheet, .ics reminders, heatmap,
  insights, late-period card, history search, partner share, undo.
- UI directions page (Sketchbook, Pine & Dandy, Soft Clay, Bold Print, Night Garden) → no pick;
  user **does not like the cycle ring**.
- User's idea: uterus with a sweeper cleaning the lining day by day + year badge; or a
  tree/flower dropping petals. First drawings "not impressed"; v2 cartoon crew "even worse"
  (feedback: **too childish, too busy, uterus looked bad**; wants **detailed illustration**).
  → Final: refined **anatomical art-print plate** (accepted; built into the app).
- Also wanted: crazy-cramps support, shareable year card ("Wrapped"), mini games to escape,
  feeling better on dark period days, everything free.
- Pinterest: no connector exists; best route is user makes a board and shares the link
  (pinterest.com and api.pinterest.com are blocked by this environment's network policy until
  approved).

## 4. Files (love-ute/)

- `src/` web app: `index.html`, `app.css`, `core.js` (state, storage, cycle engine, patterns,
  flags, cramp stats), `plate.js` (uterus illustration), `views.js` (Today, Calendar, log sheet),
  `ute.js` (letters, GC), `escape.js` (comfort + games), `analysis.js`, `more.js` (settings
  screens, badges, reports, .ics), `wrapped.js`, `muslim.js`, `native.js`, `main.js` (actions,
  demo data, PIN, boot).
- `android/` Capacitor Android project (app id `com.loveute.app`).
- `scripts/build-www.sh` wraps `src/` into a full HTML document in `www/`.
- `package.json`, `capacitor.config.json`, `README.md`, this log, `../CLAUDE.md`.

## 5. How to rebuild the APK (gotchas learned)

1. Capacitor CLI 9 needs **Node 24**: `export PATH=/opt/node24/bin:$PATH`.
2. Android SDK at `/opt/android-sdk` (download command-line tools from dl.google.com, then
   `sdkmanager "platforms;android-37.0" "build-tools;37.0.0" "platform-tools"`). Capacitor 9
   targets SDK 37. Write `android/local.properties` with `sdk.dir=/opt/android-sdk`.
3. Maven Central returns **429** through the proxy if Gradle downloads in parallel. Fix:
   `~/.gradle/init.d/mirror.gradle` adding `https://maven-central.storage-download.googleapis.com/maven2/`
   and `~/.gradle/gradle.properties` with `org.gradle.parallel=false`, `org.gradle.workers.max=2`.
4. `cd love-ute && npm install && npm run sync && cd android && ./gradlew assembleDebug`
   → `android/app/build/outputs/apk/debug/app-debug.apk`. Bump `versionCode` in
   `android/app/build.gradle` each release. Debug key SHA-256 starts `67286b63…` (in
   `~/.android/debug.keystore`; if it changes, users must uninstall before updating).
5. Emulator: no KVM here → needs `ANDROID_I_WANT_MY_TCG=yes`, `-accel off`; boots in ~6–9 min,
   system_server is unstable; drive the WebView via the DevTools socket with raw CDP
   (Playwright connectOverCDP does not work with WebView).

## 6. Known gaps / ideas for next steps

- Bundle fonts into the APK (they load from Google Fonts online; offline they fall back).
- Ask (AI) doesn't work in the APK.
- Share sheet not visually confirmed on the emulator (logic tested).
- Play Store release needs a real signing key.
- Possible: Mochi wardrobe, Home Sweet Womb and Colour Me Calm games, Pinterest moodboard,
  hour-based fiqh calculations, 'adah (habit) rules for istihada.

---

## Message log

Short summaries of each user message, in order.

1. Wants a cutesy, whimsical period app, ladybug themed, lots of puns; or offer directions to choose from.
2. Didn't like round 1; wants hand-drawn yet whimsical.
3. Hand-drawn look fine, but dislikes the concepts; be creative.
4. Likes "the hormone one" and "Love, Ute"; wants more options; wants to feel better on a dark period; features later.
5. Keep Love, Ute + Hormone GC, add fitting elements from others; list basic + premium features, puns, "period points", mini games to escape mentally; must also track.
6. Make each design direction a UI option (menu to switch by feeling); build a testable version with expected period-app features.
7. Explore a fruit design — pineapples, others, or a combination.
8. Delete everything, start afresh; combine Clue and Flo free + paid features; functional before cute.
9. "Improve it."
10. Now design a UI; suggest directions to choose from.
11. Asked about a Pinterest connector/reader and auto moodboards from Pinterest.
12. Doesn't like the cycle ring.
13. Idea: uterus with a tiny sweeper cleaning the lining day by day until clean, year-end badge (12/12); or a tree/flower dropping petals.
14. "Yes please" — show both.
15. Not impressed; add cramp visualisation (gets crazy cramps); crew too boring; improve the uterus drawing; shareable 2026 card; a forgotten feature name (interpreted as Wrapped).
16. "This is even worse" → answered: too childish, too busy, uterus looks bad; wants detailed illustration; no references.
17. Just build the app with all requested features.
18. Yes (save to GitHub); make it an APK to install and test straight away.
19. "Resume" (after session restart) — finished emulator testing.
20. Add features specific to Muslim women.
21. Context almost full: create a log of everything discussed; after every new message, add it to the log before replying.
22. The Muslim features could be more aesthetic.
