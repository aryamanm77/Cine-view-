# Testing results

## 15 December 2026 release

See [ADVANCED.md](ADVANCED.md) for the current results against 2e711f3. The saved suite checks keyboard focus, reload, storage denial, fallback group booking and deferred QR loading. The groups suite checks the camera, selection and pricing for adjacent Gold seats. The Node suite exhaustively enumerates open seat windows across all 12 rows for parties of two through six.

[ENGINEERING.md](ENGINEERING.md) compares the previous build with b50d98a. [RELEASE.md](RELEASE.md) covers the preceding build. Older sections below describe earlier builds. The current suite includes exact picking parity, a two-tab reservation conflict, private calendar downloads and a complete comparison journey before checkout.

Run `npm test`, then `npm run build` and `npm run preview`. Install Playwright and Chromium separately for browser checks (`npm install --no-save --package-lock=false playwright` and `npx playwright install chromium`). In a second shell run the following in the project directory.

```sh
export CINEVIEW_URL=http://127.0.0.1:3000/
for suite in smoke listings upgrade saved mobile-booking groups compare projection 3d touch render-cost performance
do
  node "scripts/browser-$suite.mjs" || exit 1
done
```

Set `SOFTWARE_WEBGL=1` for Chromium software rendering, `CHROMIUM_BIN` for an existing browser executable and `SCREENSHOTS_DIR` to capture supported views. Playwright's synthetic storage tests run in fresh contexts. Use test data only.

### Additional checks for this release

The performance suite runs 15 timed batches of eight searches against an isolated, seeded cache with blocked remote artwork. Its median measures synchronous DOM and filter work. The render-cost suite uses actual WebGL triangle submissions. Set SCREENSHOTS_DIR to keep the captures. Use the same environment on each revision.

The following optional checks use a disposable tools folder. They preserve the application dependencies. Run in Bash from the project root.

```sh
tools=$(mktemp -d)
npm install --prefix "$tools" eslint@9.39.5 @eslint/js@9.39.5 globals@17.15.0 typescript@5.9.3
cp scripts/eslint.config.mjs "$tools/"
"$tools/node_modules/.bin/eslint" -c "$tools/eslint.config.mjs" js scripts vite.config.js
"$tools/node_modules/.bin/tsc" --noEmit --checkJs --allowJs --target es2022 --module esnext --moduleResolution bundler --skipLibCheck node_modules/vite/client.d.ts js/{booking-store,calendar,seat-hit-test,seat-batches,house-details,seat-labels,releases,data}.js
npm audit
```

## 14 December 2026 upgrade

See [UPGRADE.md](UPGRADE.md) for that release comparison, reproduction procedure and limitations. Run `npm test` after installing dependencies. It checks all seats with the three GLBs and verifies booking history preservation. Two additional Playwright checks cover catalogue state, storage denial and per-view rendering costs.

```sh
node scripts/browser-upgrade.mjs
SCREENSHOTS_DIR=./captures node scripts/browser-render-cost.mjs
```

The browser checks use the same environment variables as the existing suite.

## Earlier test runs

The production build was tested with Chromium 156 on Linux. The browser was run headlessly with SwiftShader for 3D and with WebGL disabled for the 2D fallback. The source archive includes the browser checks in `scripts/`.

## Redesigned 3D booking

- In Chromium touch emulation, tapped a visible chair to inspect its exact seat number, moved to the adjacent seat with the arrow, and used the number finder to assemble a four-seat booking. Opened two distinct selected seats from the cart, returned to the auditorium and checked fullscreen.
- Checked the 3D layout and kept checkout within the viewport at widths 320, 375, 390, 768, 1024, 1440 and 1920. Checked landscape at 568×320 and 844×390. The WebGL fallback passed multi-seat selection, removal, reload and checkout. The smoke test also covered the ticket and the six main routes.
- The projected trailer test passed with a fixture player, including matching screen perspective, continuity during seat preview, sound controls and unavailable-stream handling. The tests used emulation and software WebGL.

## Catalogue and location

- Verified image decoding for the Top 30, five in-theatre listings and six upcoming posters against the public sources on 13 December 2026. Tested real BigDataCloud reverse geocoding with simulated Mumbai coordinates. Verified manual Bengaluru selection, venue filtering and the Ramayana session link. Sampled three INOX movie URLs and a city page, which returned HTTP 200. Actual screenings and venue operating status were not individually confirmed.
- The new browser-listings test uses a controlled publisher response to verify release replacement, cache expiry, permission denial, city aliases and the 320px location workflow. The end-to-end smoke and mobile booking checks passed on the new build.
- The earlier mobile rebuild passed projected trailer and audio command tests with a simulated player. The gesture test passed rotation, pinch, seat preview and look-around but timed out while taking a screenshot after changing graphics quality under software WebGL. No physical mobile performance claim is made.

## Mobile-first interface

- Tested the production files in headless Chromium. The managed preview relay was unavailable, so Playwright loaded the static build through request interception.
- Browser image decoding verified seven now-showing posters and two coming-soon posters sourced from Bollywood Hungama. The Ramayana feature uses DNEG artwork. These external images require network access.
- Checked phone screenshots of the home page and 3D seat selection at 320×568 and 390×844. The numbered picker now starts within the initial screen at both sizes. Checked checkout and the QR ticket at 390×844.
- Tested search and filters, seat selection by row and number, multiple Premium seats, draft restoration, removal, simulated checkout and ticket generation. Checked all six pages for horizontal overflow at widths 320, 375, 390, 768, 1024, 1440 and 1920. Phone sizes were emulated, with no physical iPhone or Android device test.

## Trailer audio

- The production build and player fixtures verified muted startup, mute and unmute commands, and the booking control’s disabled and active states. A live YouTube audio check was unavailable in the Cloud environment.

## Auditorium-only booking

- The production build passed. DOM checks verified the default 3D tab, absence of the Seat Map, the seat-number fallback, Premium pricing, multi-seat totals, stored draft and seat removal. A renderer fixture also exercised seat previews and graphics recovery.
- The managed preview could not bind its local port, so the revised layout was not visually rechecked in a browser.

## Previous seat selection and phone layout

- Chromium touch emulation verified the Premium section and individual seats across rows, alongside cart totals, removal, selection after reload and checkout at 320×568, 390×844, 430×932 and 844×390.
- The 3D projection check verifies a chair click changes the cart with the original camera still in place. The separate seat preview then opens the selected view and preserves the trailer player.

## Indian catalogue and screen trailers

- The Indian catalogue, genre and language filters, future-date Mumbai showtimes, 2D seat selection, checkout and ticket all passed the Chromium smoke test. The checkout and ticket totals matched their rupee seat prices.
- The projection test used a controlled cross-origin player fixture. Chromium screenshots confirmed that the video surface aligned to the 3D screen, remained the same player instance as the camera entered a seat, and returned to artwork when the fixture reported a playback error.
- Chromium loaded the official Ramayana Hindi trailer player and confirmed its title and channel. The Cloud network blocked its Google video media requests, so the real stream did not play in this environment. The application keeps the screen artwork in place when playback cannot start and provides the official watch link.
- Historical USD receipts keep their original amount and currency. New bookings use INR.

## Original auditorium verification

| Area | Result |
| --- | --- |
| Catalog and film details | Featured carousel, title search, genre and language filters, upcoming films, and teaser playback passed. |
| Showtimes | Selecting the second venue and a future date carried the venue, date and time into the booking flow. |
| Live chair selection | A click on the 3D geometry opened the selected chair’s live view. Front, middle, rear and corner captures showed the corresponding changes in screen size and angle. |
| Camera and input | Overhead, keyboard look and reset, canvas resize and fullscreen passed. Mobile Chromium emulation verified one-finger orbit, two-finger pinch/pan, the animated seat flight, and touch look from a seat. The overhead framing was widened after capture review to include the back rows. |
| Graphics settings | Low, Medium, High and Ultra each rendered in Chromium. |
| WebGL loss and fallback | An induced WebGL context loss switched the page to the previous seat map. After restoration the auditorium could be reopened. With WebGL disabled, all 168 seat buttons were present and keyboard navigation worked. |
| Booking and storage | Multi-seat selection and removal, draft reload, simulated wallet checkout, ticket history, and booked-seat availability after purchase passed. |
| Ticket output | The ticket QR and downloaded PNG both decoded to the saved booking ID. Chromium generated a printable PDF containing the film, screening details, seats and booking ID. |
| Responsive layout | All six pages passed page-level overflow checks at **320, 375, 390, 768, 1024, 1440 and 1920 px**. A separate 844 × 390 landscape check passed. The 3D viewport was also inspected at desktop and mobile-sized dimensions. |
| Production build | `npm run build` succeeded. Vite reports its size advisory for the lazy-loaded Three.js bundle, approximately 904 kB minified and 272 kB gzipped. |

## Measured frame rate

The original auditorium seat models and Low quality profile were sampled with the built-in frame meter in the overhead scene. The meter forces continuous rendering for about 2.4 seconds. Ordinary idle views render on demand.

| Browser viewport | Canvas resolution | Low quality, Chromium software WebGL |
| --- | --- | --- |
| 1440 × 1000 | 698 × 438 | 1.0 FPS |
| 390 × 844 | 258 × 219 | 2.1 FPS |

These measurements are from the Cloud machine’s CPU-backed graphics environment. The 60 FPS desktop and 30 FPS smartphone targets remain unverified on hardware-accelerated devices. Physical iOS and Android devices and a live screen reader were unavailable.
