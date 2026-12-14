# CineView upgrade report

14 December 2026 · Baseline `636c756` · Existing Vite and vanilla JavaScript application

## What changed for a visitor

| Area | Before | After |
| --- | --- | --- |
| Browse | Searching replaced the entire grid. Reset was available only with zero matches. | Matching movies keep their cards. Active filters have a visible count and reset button. Refreshing the URL restores the tab, title query, language and genre. |
| Posters | A 4∶5 crop removed part of the portrait artwork. | A 2∶3 frame fits the publisher's portrait posters. The existing image retries and title fallback remain available. |
| Show date | The link from booking back to the film lost the chosen day. | Both pages share the chosen date, validated against the seven-day booking window. |
| Sections | The same three small buttons appeared on desktop and mobile. | Desktop lists the three row ranges and prices separately. Phones keep a compact strip. Chairs have tier-tinted backs and the selected seat stays mint. |
| Finding a seat | The number grid could leave only two numbers on a third row. | At 378 CSS pixels and above the dialog fits two rows of seven. Narrow screens keep five columns with 44-pixel targets. Unavailable numbers are disabled, struck through and labelled for assistive technology. |
| Comparing seats | Returning to a preview rebuilt the cart and picker. Changing seats used a ceiling-height flight. | Each chip has an explicit Preview action and separate removal. Same-row previews use a 480 ms movement with interpolated field of view. Travel across rows keeps the higher clearance path. Reduced motion still jumps directly. |
| Ticket history | Unreadable storage could break a page or be replaced at checkout. | Invalid drafts are ignored. Unreadable history blocks writes. Valid older tickets and unknown fields survive the next checkout. Returning from a cached page refreshes availability. |

## Renderer measurements

Instrumented WebGL draw calls in headless Chromium 156 with SwiftShader on Linux. The same 390 × 800 CSS pixel viewport, Low preset, reduced motion and film were used for both builds. The desktop sample is 1440 × 900. External media was blocked during the render comparison for a consistent projection. The title shown in offline captures is the existing local fallback. Submitted triangles include the room, not just the chairs.

| View | Baseline triangles | Upgraded triangles | Reduction | Draw calls before → after |
| --- | ---: | ---: | ---: | ---: |
| Overview | 429,826 | 140,866 | 67.2% | 32 → 36 |
| Overview with three seats | 429,826 | 143,154 | 66.7% | 32 → 36 |
| A6, front | 429,818 | 20,054 | 95.3% | 28 → 29 |
| F9, middle | 429,820 | 92,078 | 78.6% | 29 → 34 |
| L9, rear | 429,822 | 144,946 | 66.3% | 30 → 34 |
| L9, lights off | 425,790 | 140,914 | 66.9% | 28 → 32 |
| Overhead | 428,526 | 107,406 | 74.9% | 31 → 30 |
| Desktop, three seats | 429,830 | 205,846 | 52.1% | 34 → 38 |

The built-in overhead sample reported 0.7 FPS on both the baseline and final runs at a 284 × 335 drawing buffer. An intermediate sample reported 0.4 FPS. Chromium was using CPU emulation in a shared two-core environment, with other tests active during some samples. These measurements show no demonstrated FPS gain. A hardware comparison is still needed.

The work saved depends on camera position. Each chair is checked against the viewing frustum using a conservative bounding sphere. Visible chairs are grouped by projected size into up to three instanced models. Each group retains a map to the original seats for raycasting. A static shadow refresh includes off-camera casters. The extra groups can increase draw calls as shown above. Geometry counts do not predict frame rate on real hardware.

### Loading, memory and image quality

- Initial chair files for automatic Low and Medium total 110,268 bytes, down from 255,960 bytes (56.9% fewer raw bytes). The 172,276-byte detail model loads on demand for High and Ultra. A full set of three files costs 26,584 bytes more than the old pair. These are file sizes before HTTP compression.
- The lazy renderer module grew from 915,917 to 918,910 bytes before compression. Vite reports 278.34 kB gzipped and a chunk-size warning. The catalogue, checkout and ticket pages do not import the 3D engine.
- Low, Medium and High cap the backing buffer at 3.4 megapixels. Ultra caps it at 5.2 megapixels. The renderer also observes the device renderbuffer limit. Dynamic resolution can recover after a sustained period of fast frames.
- Leaving Ultra disposes of its bloom and postprocessing targets. Dropping to Low or Medium releases the shadow map. Non-cached navigation releases the renderer, shared materials, geometry, instance buffers, projection and event observers.
- The updated materials use the existing CC0 fabric normals on the seat shells. The wall fixtures have a wider falloff. One instanced layer adds light along the stepped aisles. The camera and colour pipeline still use the existing screen geometry, seat eye points, sRGB output and ACES room lighting.
- The catalogue reuses cards with a bounded cache. Icon conversion processes only new placeholders. The seat form avoids regenerating 168 options when the selection, inventory and row are unchanged.

## Validation

- A fresh installation using the lockfile passed the unit tests and produced a byte-for-byte match of the entire production directory.
- Built with Vite 7.3.8 and esbuild 0.28.2. The npm advisory count fell from two development-tool findings to zero in this run.
- 672 centre-point raycasts covered all 168 seats in four profiles. The test uses real GLBs and the application's pointer handler. It also checks malformed history, invalid drafts, legacy fields, duplicate selection and repeat booking.
- Chromium exercised all six routes at 320, 375, 390, 768, 1024, 1440 and 1920 pixels and landscape. Separate mobile tests checked selection, cart removal, touch targets and checkout at 320 × 568, 390 × 844, 430 × 932 and 844 × 390.
- Checked search, filter reset, release replacement, city alias, geolocation denial, operator links, date retention, draft reload, Indian currency, checkout, local booking, QR display, print action, PNG download and legacy USD display. The release and player tests use controlled responses. The home page was separately checked with remote images enabled.
- Exercised WebGL selection, front/middle/rear/corner previews, keyboard look and reset, fullscreen, context loss, fallback and restoration. Projection tests check player position, mute commands, continuity, the lighting switch and failed-stream recovery.
- Reproduced a missing click on the first Auditorium tap following touch look-around. A stationary touch release now returns from preview. The mode guard prevents a second camera flight from the following click. Mouse and keyboard retain the click behavior.
- The original keys remain `cineview.bookings.v1`, `cineview.draft.v1`, `cineview.releases.v2` and `cineview.location.v1`. No migration is required.

## Reproduce

Use the Node and npm versions described in README.md. Run `npm ci`, `npm test`, `npm run build` and `npm run preview`. Install Playwright and Chromium separately for browser tests. Point `CINEVIEW_URL` at the preview root with a trailing slash. The automation used intercepted requests to serve the compiled files directly. The render test selects the sixth available seat in rows A, F and L. Demo inventory changes with the date and venue, so later runs can select different seat numbers.

```sh
for suite in smoke listings mobile-booking upgrade projection 3d touch render-cost
do
  node "scripts/browser-$suite.mjs" || exit 1
done
```

Set `SOFTWARE_WEBGL=1` to use SwiftShader. Use `SCREENSHOTS_DIR` to save captures. For deployment, use the root Vite build command and serve `dist/` as a static site, keeping its six HTML files. No SPA rewrite or client secrets are needed.

## Release boundaries

Bookings and payments are demonstrations stored in the browser. There is no payment processor, shared operator inventory or server-side ticket validation. Live times open through external providers. Artwork, listings, geolocation and video depend on upstream availability, region, browser permissions and embedding rights. Retain the existing credits and check commercial distribution permissions before a paid launch.

Responsive tests used Chromium emulation. Hardware GPU speed, sustained battery and memory use, physical iOS/Android behavior, Safari and Firefox need independent device checks. The measured counts describe geometry and asset sizes. SwiftShader frames are CPU-bound and unsuitable for validating desktop or phone FPS targets.
