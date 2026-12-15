# CineView engineering report

**Baseline** [b50d98a](https://github.com/aryamanm77/Cine-view-/commit/b50d98a095e698f8791ecb7576a30cdc686210c7) · **Review date** 15 December 2026

I saved the clean baseline in a Git branch and checked the integrity of a source and production ZIP before editing. This release builds on the existing six-page Vite application. It retains the dependency lockfile, JavaScript architecture, data keys, Indian catalogue, prices, seat geometry, assets and external service contracts.

## 1. Architecture and data integrity

| Subsystem | Before | After |
| --- | --- | --- |
| Catalogue | Search rebuilt the catalogue and resolved release records during every input event. | A film index and a cached snapshot serve searches. A new feed object or a new date in India invalidates that cache. The date formatter is shared. |
| Refresh | A persistent interval checked the feed. A refused cache write prevented a successful response from displaying. | A cancellable timer pauses on hidden pages. Validated data can display in memory when storage rejects writes. A newer release snapshot from a second tab refreshes the visible list. |
| Booking | Confirmation parsed history twice and used separate reads for validation and writing. | Confirmation checks and saves against a single snapshot within the existing lock. Unknown legacy fields survive. A corrupt history blocks an overwrite. |
| Rendering | The renderer imported the Ultra pipeline at every graphics level. Every seat guide was created at startup. | Three.js core and WebGL can be cached separately. Ultra loads its own effects module. The 168 seat numbers and 24 row guides are created only for Overhead. Unchanged camera and selection state skip label projection. |
| Lifecycle | Resizing could reset the drawing buffer twice. Some pointer handlers and frame callbacks had no explicit teardown. | The renderer sets dimensions and pixel ratio in one operation. Cleanup covers camera listeners, native video callbacks, post-processing passes and late model and texture arrivals. Background tabs stop drawing. |

### Module and route map

- **Home and Movies** use index.html and movies.html with catalog.js. The film and release records come from data.js, india-films.js, popular-films.json and releases.js. The shared header, navigation, icon rendering and city dialogue remain in ui.js.
- **Movie details** uses movie-details.html with details.js, city.js, cinemas.json and trailers.js. Bollywood Hungama supplies public release data. The optional location flow uses browser geolocation and BigDataCloud. Operator links provide actual showtimes.
- **Seat selection** uses booking.html with booking.js. It imports renderer.js on demand. auditorium.js, house-details.js and seat-batches.js compose the room. camera.js, seat-interaction.js, seat-hit-test.js and seat-labels.js handle navigation and picking. projection.js handles native video and embedded players. cinema-effects.js adds Ultra post-processing.
- **Checkout and tickets** use checkout.html, ticket.html, checkout.js, ticket.js, calendar.js and booking-store.js. The current draft stays in session storage and the history stays in local storage. The original show key, release cache and ticket formats remain valid.
- **Assets** include three seat GLBs, seven WebP surface maps, local fonts, SVG branding, original poster references and video. FontTools converted the supplied Cinzel font into WOFF2 with its character map verified. The original TTF and OFL licence remain in the source.

## 2. Rendering and interaction

The renderer still uses Three.js, WebGL 2, physically based materials, ACES tone mapping, sRGB output, instancing, PCF shadows and the existing live trailer projection. Matching opaque finishes now share a batch with baked vertex colours. The wall and ceiling light pools use a single additive draw. Medium retains screen bounce and uses the light pools for sconces. High and Ultra retain the additional point lights. The directional shadow camera now applies its configured bounds before use.

The new plate atlas stores twelve row letters and fourteen seat numbers. Two adjoining quads form each label. Seat detail now accounts for the physical drawing buffer when the resolution falls below one pixel per CSS pixel. The same three models remain available. There is no extra worker transfer per frame. Expensive repeated catalogue work was removed at the source, and static shading is prepared once on shared geometry.

The home carousel adds named desktop selectors, keyboard controls and a short synopsis. The phone layout keeps compact navigation. Shared focus treatment, tabular prices, touch feedback, a consistent motion curve and a responsive seat sheet extend the existing design. Camera interpolation has zero velocity and acceleration at the ends of each segment. Reduced motion still bypasses the flight.

In **Find seat**, choose a row under Standard, Gold or Premium. Select **Add seats** to toggle individual chairs or **Preview seats** to look around without committing. Existing dropdowns and cart controls remain. The view readout uses distance to the screen centre and the horizontal angle between the screen edges from the real seated eye point. Dimming the lights hides the readout. These values describe the model, not a surveyed multiplex.

## 3. Performance measurements

| Measure | Baseline | Upgrade | Interpretation |
| --- | ---: | ---: | --- |
| Eight search updates, median | 203.4 ms | 5.3 ms | 97.4% less synchronous work in the populated-cache test |
| Home JS and CSS, gzip | 31.37 kB | 32.62 kB | +1.25 kB |
| Booking JS and CSS before 3D, gzip | 42.43 kB | 44.87 kB | +2.44 kB |
| Cinzel file | 46,116 B | 19,660 B | 57.4% smaller |
| Largest minified JS file | 674.92 kB | 343.35 kB | 49.1% smaller, avoiding the previous build warning |
| Initial 3D JS, gzip | 177.63 kB | 176.94 kB | Includes both new Three.js chunks and the renderer |
| 3D JS with lighting tables and Ultra effects, gzip | 278.91 kB | 282.81 kB | +3.90 kB when all effects load |
| Plate texture, estimated RGBA8 with mipmaps | 5.33 MiB | 0.50 MiB | 90.6% smaller |
| Plate canvas, estimated RGBA8 | 4.00 MiB | 0.375 MiB | Excludes driver and browser overhead |

The CPU and GPU figures model one resource each. Browser allocation and residency vary. They do not establish a whole-process memory reduction. The gzip measurements use Vite output and per-file compression. Third-party media, HTML and fonts are separate. The catalogue benchmark uses 30 current and 30 future entries, two warmups and 15 timed batches. It excludes network latency, image decoding and paint.

### GPU submissions

The existing instrumentation counts submitted triangles and draw calls in one settled frame on Low, at 390 × 800 and then 1440 × 900. A smaller number of calls reduces driver work. It does not guarantee a faster frame.

| Camera | Triangles before | Triangles after | Calls before | Calls after |
| --- | ---: | ---: | ---: | ---: |
| Mobile overview | 139,510 | 105,478 | 36 | 28 |
| Three seats selected | 141,834 | 107,802 | 37 | 29 |
| Front A | 14,198 | 14,590 | 28 | 24 |
| Middle F | 88,706 | 68,062 | 33 | 27 |
| Rear L | 142,146 | 111,942 | 33 | 27 |
| Rear dimmed | 142,146 | 111,942 | 33 | 27 |
| Overhead | 106,086 | 106,462 | 31 | 21 |
| Desktop overview | 204,526 | 151,370 | 39 | 29 |
| Rear corner | 225,346 | 216,170 | 32 | 27 |

The extra plate quads and lighting add triangles in the front and overhead views. The built-in Low overhead sample at 284 × 335 returned **2.9 FPS before and 2.6 FPS after** on shared CPU-based SwiftShader. These short runs show no verified frame-rate improvement. Physical 60/120 Hz devices, sustained mobile temperatures and GPU timing require hardware testing. Forced frame caps were avoided. The renderer follows display refresh while moving and stops scheduling frames when idle.

## 4. Verification and deployment limits

- The production build, ESLint checks, focused TypeScript checks on JavaScript modules and Node tests passed. The dependency audit reported zero known vulnerabilities. The application remains JavaScript. Type checking covered core data, booking, seat and label modules.
- Unit checks covered 672 seat-centre picks, full-scan agreement for 268 hits and 212 misses, all 168 angle and distance calculations, damaged records, duplicate booking prevention, privacy and calendar formatting.
- Chromium checked all six routes at 320, 375, 390, 768, 1024, 1440 and 1920 pixels, additional portrait and landscape controls and an ultrawide home capture at 2560 pixels. Review included front, centre, rear, corner, dimmed, overhead and selection views.
- The browser suite exercises keyboard and touch interaction, row shortcuts, selection and removal, preview-only state, multi-seat totals, four profiles, camera transitions, trailer controls, context recovery, fullscreen, disabled storage, cross-tab changes, checkout, QR, PNG, calendar download, print invocation and historical tickets.
- The tests use isolated browser profiles and local production assets. Controlled publisher, location and player responses exercise integration logic. A separate network-enabled capture checked real artwork. Provider availability, regional playback, physical phones and non-Chromium browsers are outside the verified scope.

CineView remains a booking demonstration. Live cinema inventory, real payment processing and admission are outside its existing contracts. See [TESTING.md](TESTING.md) to reproduce checks and [README.md](README.md) for installation and deployment. Roll back by serving the archived b50d98a build on the same origin. No storage migration is required.
