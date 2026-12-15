# CineView engineering comparison

This release continues the six-page vanilla JavaScript, Vite and Three.js application at `2e711f317bbbcb91dac57188636c200d3a5f3ebb`. A local branch and a source archive preserve that checkpoint. No framework, service, dependency or existing storage key changed.

## What changed

- **Home and Movies.** Desktop carousel selectors include film thumbnails. The existing catalogue, search and filters now include Saved. Bookmark controls work from posters and the details page. Saved film IDs use a separate `cineview.saved.v1` list with storage-event and browser history synchronization. Denied storage produces feedback. Only IDs that resolve to known film records are rendered. Catalogue searches reuse cards by film ID and release state, checking changed records before reuse.
- **City and showtimes.** The city dialog is created when opened. Its compact sheet retains a visible close control. Venue links are built on expansion. Existing permission handling, manual city lookup, refresh intervals and operator links remain in place.
- **Seat selection.** The original number controls, live picking and preview work alongside **Sit together**. A separate module scans physical blocks for available windows of two to six seats, excluding previous choices. Options favour central placements and moderate screen angles. The middle seat preview displays the group price. The cart changes only when the user adds seats. A fresh availability check and a single draft write protect group additions. A failed write rolls back the new group. Row navigation still allows individual previews.
- **3D rendering.** High and Ultra use a restrained cloth sheen. The model includes additional acoustic ribs, warm cove lighting and broader pools of light. The existing instancing, contact shading, adaptive resolution, ACES rendering and on-demand loop remain. Number plates are culled from behind. Seated views keep natural fabric colours. Moving the pointer within the same chair skips redundant label and material updates. Crowded pins try the opposite side before reducing to dots. Every selected ID remains in the cart.
- **Payment and tickets.** Contact and payment fields use distinct icons. Pending state guards repeat submission. Checkout retains availability checks, estimated totals in INR and existing local receipts. Ticket history uses poster thumbnails and venue names, with a ticket icon for missing art. The detail page loads the QR encoder on demand, uses a light ticket stub and releases the calendar URL on final page exit. CSS transitions respect reduced motion. Rapid navigation tests exposed an aborted document transition in Chromium, so motion is applied to individual components.

## Measured costs

| Measure | Before | After |
| --- | ---: | ---: |
| All three chair GLBs, bytes | 282,544 | 229,316 |
| Initial chair models at Low or Medium, bytes | 110,268 | 89,748 |
| Normal and UV attributes, bytes including alignment | 134,000 | 80,400 |
| Ticket history initial JS, gzip bytes | 34,590 | 26,016 |
| Catalogue initial JS, gzip bytes | 24,706 | 26,178 |
| Booking initial JS, gzip bytes | 30,950 | 32,856 |
| Full production directory, bytes | 3,176,137 | 3,141,700 |
| Eight consecutive search updates | 5.3 ms | 4.4 ms |
| Mobile overview triangles / calls | 105,478 / 28 | 106,482 / 28 |
| Desktop overview triangles / calls | 151,370 / 29 | 152,374 / 29 |
| Overhead triangles / calls | 106,462 / 21 | 107,466 / 21 |

The benchmark counts entry modules and module preloads in each built HTML page, compressed individually. The QR chunk is still needed to display a ticket. New controls add JS to browsing and booking. The directory size counts raw files, excluding dependencies. Browser measurements used Chromium with the built assets served from local route interception. The search benchmark uses three 15-batch runs per revision with a seeded cache and external images disabled. The run medians were 6.0, 5.3 and 3.6 ms before and 4.4, 3.3 and 4.5 ms after. Variability limits generalization.

The GLB comparison checked 6,700 vertex positions and triangle indices for exact equality. Normal and UV components use normalized 16-bit storage. Maximum absolute component errors were below 0.000016 and 0.000008 respectively. The attribute figure counts only those buffers, including padded normal strides. Total GPU memory, process memory and physical energy use were not measured.

Added details cost 1,004 submitted triangles in the sampled views. SwiftShader Low overhead at 284 × 335 measured 2.6 FPS before and 3.8 FPS after. Separate final regression samples measured 2.4 FPS at 648 × 511 and 2.5 FPS at 284 × 367. Shared CPU software rendering is sensitive to contention. Physical GPU and 60/120 FPS targets remain unverified.

## Validation and limits

The production build, ESLint, focused JavaScript type checks, Node regression suite and npm audit passed. The browser suites and reproduction steps are in [TESTING.md](TESTING.md).

- Checked all 168 sightlines, 672 seat picks, 480 comparisons with native Three.js, and 324 open group windows across all rows and sizes. Tested unavailable seats, occupied seats, tiers and aisle boundaries.
- Inspected Home, Movies, Details, Booking, Checkout, Ticket, city and venue controls, seat picker, cart, empty states and history. Exercised widths 320, 375, 390, 768, 1024, 1440 and 1920 plus landscape. Reviewed front, middle, rear, corner, overhead and lights-off views.
- Verified keyboard and touch navigation, quality changes, controls, fullscreen, context restoration, fallback, group selection, preview, removal, reload, totals, checkout conflicts, legacy USD receipts, QR display, downloadable PNG, print and calendar generation.
- Public listings and external player regressions use controlled responses for reproducibility. Real artwork was also checked with external requests enabled. Live access, streaming, precise location and multiplex coverage depend on the visitor and providers. Physical Android, iOS and Safari were not tested.
- Orders, seating inventory, payment and QR codes are browser-local demonstrations. Real admission requires authorized inventory, server-side reservations, payment processing and ticket verification.
