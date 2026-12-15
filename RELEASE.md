# CineView release review · 15 December 2026

Baseline [3a3ae54](https://github.com/aryamanm77/Cine-view-/commit/3a3ae54) was archived before editing. The existing vanilla JS, Three.js, GLB assets, CSS, Vite configuration and six-page structure remain in place. No dependency or storage migration is needed. [UPGRADE.md](UPGRADE.md) covers the earlier work from 636c756.

## The booking journey

| Area | Before | After |
| --- | --- | --- |
| Home and film details | 3D entry in navigation or through showtimes | A visible **Preview seats in 3D** link follows the featured film. The preview link on details follows the date you choose. Home remains the entry page. |
| Finding a seat | Preview attached to a seat already in the cart | Inspect an available chair in 3D or Overhead, or choose its exact number in Find seat. **Preview** works before adding it. |
| Comparing views | Change selected seats through the cart | Previous and next buttons and the bracket keys move between available seats in a row. Each stop shows the seat ID. An unselected view shows the tier, price and **Add seat**. The draft and total only change on a booking action. |
| Small screens | Little room for extra controls above a seated view | Compact return and comparison controls respond to viewer width. Cart chips keep separate Preview and remove actions. The exit returns to the previous view. |
| Inside the room | Selection lights carried into the seated perspective | Seats have physical number plates and darker seams and bases. Low lighting follows the stage and side walls. Booking lights remain available in selection views and disappear when seated. |
| Checkout | Availability checked at confirmation | Conflicting same-browser bookings disable payment and identify affected seats while checkout is open. History navigation also triggers a recheck. Tier labels and prices are grouped in the summary. |
| Tickets | QR code, PNG and printing | All three remain. INR tickets support private calendar downloads with IST converted to UTC, duration when known, demo status and seat numbers. No customer name or email is exported. Legacy tickets keep their original currency and skip calendar export. |

The catalogue still uses the same poster sources, title selection, city flow, cached releases and external showtime links. Invalid release dates are handled defensively. A browser rate limit on history changes during fast searches no longer interrupts filtering. Currency formatters are reused.

## Rendering and picking

The picker tests inexpensive bounds first. It looks up the active instance slot for each candidate and tests the actual GLB surfaces, keeping the closest hit. Empty gaps remain empty. The number plates share a single 1024 × 1024 canvas texture and one mesh. A small normalized vertex attribute darkens seams and underside surfaces on the shared chair geometry. Selected accents only draw for active chairs. The renderer still supports all four profiles, the dimmer, context restoration and the accessible fallback.

| Measurement | 3a3ae54 | Release | Difference |
| --- | ---: | ---: | ---: |
| Initial renderer chunk, gzip | 278.34 kB | 177.63 kB | −36.2% |
| Additional lighting tables, gzip | included | 101.28 kB | deferred |
| Renderer plus tables, gzip | 278.34 kB | 278.91 kB | +0.57 kB |
| Mesh raycast calls over 672 centre picks | 112,956 | 3,024 | −97.3% |
| Chairs resolved correctly | 672 / 672 | 672 / 672 | unchanged |

Low with the house lights on avoids the tables. Dimming or choosing Medium, High or Ultra requests the tables for screen lighting. This saving applies to the renderer chunk only. The lazy renderer remains 674.92 kB minified and triggers Vite's 500 kB advisory. The plate texture adds about 5.3 MiB of GPU storage with RGBA8 mipmaps, plus canvas memory. No overall memory reduction or frame-rate multiplier is claimed.

### Submitted triangles and draw calls

The same Chromium software WebGL test counted triangle submissions in one settled frame for each view. Each cell shows triangles / calls. The mobile viewport was 390 × 800, followed by 1440 × 900 on the same Low profile. Comparisons use the same row selection procedure. Demo availability can change the exact seat by date.

| View | Before | After |
| --- | ---: | ---: |
| Mobile overview | 140,866 / 36 | 139,510 / 36 |
| Three seats selected | 143,154 / 36 | 141,834 / 37 |
| Front A | 20,054 / 29 | 14,198 / 28 |
| Middle F | 92,078 / 34 | 88,706 / 33 |
| Rear L | 144,946 / 34 | 142,146 / 33 |
| Rear, lights off | 140,914 / 32 | 142,146 / 33 |
| Overhead | 107,406 / 30 | 106,086 / 31 |
| Desktop overview | 205,846 / 38 | 204,526 / 39 |
| Rear corner | 246,106 / 33 | 225,346 / 32 |

The plates add a draw in several views. Removing the status lights from the seated view offsets that cost in lit previews. The Low overhead benchmark at 284 × 335 returned 0.7 FPS in the baseline run and 3.0 FPS in the release run. CPU load varies substantially on the shared software renderer. Hardware FPS, battery life and real-device thermal behaviour remain unverified.

## Validation and reproduction

1. Use the setup in [README.md](README.md) and run the suite in [TESTING.md](TESTING.md). The test environment used Node 24, Vite 7 and Chromium 156 with SwiftShader. Browser routing served the production files from disk. Remote listings and trailer behaviour used controlled fixtures. Separate network-enabled homepage captures checked artwork at 390 and 1440 pixels.
2. The centre test exercises 168 chairs in four quality profiles. For the count above, wrap Three.js Mesh.prototype.raycast with a counter during that loop only, on each revision. The new independent comparison matched the full Three.js scan on 268 hits and 212 misses over four camera angles. These counts describe detailed intersection work, not elapsed time.
3. Browser coverage includes search, filtering, date retention, city and listings flow, trailer alignment and sound controls, exact-seat selection, comparison without changing the draft, multi-seat totals, overhead return, touch gestures, camera movement, profile switching, fullscreen, context recovery and no-WebGL selection.
4. Checks also cover cross-tab conflicts, reload, duplicate prevention, denied storage, damaged records, historical USD tickets, demo checkout, QR, print invocation, PNG and calendar files. The calendar tests cover Unicode line folding, privacy, escaping and crossing midnight in IST.
5. All six routes were checked at widths 320, 375, 390, 768, 1024, 1440 and 1920 pixels. Compact comparison checks also include 568 × 320 and 844 × 390 landscape. The visual review covers overview, overhead, front, middle, rear, corner and dimmed views.

## Deployment boundary

This is a static demo. Seat inventory is local to the browser. Payment is simulated. Public listings, posters, geolocation and trailer availability depend on external services, browser permissions, region and connectivity. Real admission would require licensed inventory, server-side reservations and a payment provider. Safari, Firefox and physical Android and iOS hardware need independent device testing.

To roll back, redeploy the archived 3a3ae54 build or build that revision and publish its dist directory. Keep the same origin to retain local data. No storage keys were changed.
