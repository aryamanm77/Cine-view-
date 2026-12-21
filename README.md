# Cine

Cine is a vanilla JavaScript cinema booking demo featuring a curated Indian film catalogue and city-specific demo showtimes. Its WebGL auditorium contains 168 interactive seats across 12 raked rows. Compare the view from available seats before adding them. You can also revisit any selected seat with its Preview button. The same scene powers the overview, overhead and seated views. Supported trailer players are projected onto the screen at the correct depth and angle while the camera moves.

## Save a film or book seats together

Use the bookmark on a film poster or the **Save** button on its details page. Open **Saved** in the catalogue to return to your films. Compact screens show a bookmark icon for this tab. IDs are stored locally in `cineview.saved.v1`. Availability and metadata follow the current catalogue. Clearing site data removes saved films and demo tickets.

In the auditorium choose **Find seat → Sit together**, then choose two to six people and a section. The finder offers adjacent available seats in one row without an aisle. Step through the results or preview a middle seat. The preview shows the seat range and group price. Press **Add** to include the whole group. Using the comparison arrows switches to an individual preview. Choose **By number** for exact seats. The group finder also works in the accessible fallback without WebGL.

Read the [new engineering comparison](ADVANCED.md) and [test instructions](TESTING.md).

## Films and cities

- The Top 30 is a curated selection of popular 2026 films. Search includes other releases from 2026 onward and the Marvel collection. Earlier unrelated titles remain available through saved films and tickets. The featured carousel opens on Avengers: Doomsday, followed by Ramayana, Dhurandhar: The Revenge and Jailer 2. The release tabs use a separate schedule with a 19 December 2026 fallback, excluding identified streaming titles from In Theatres. In Theatres and Coming Soon refresh from Bollywood Hungama on catalogue visits and hourly while the catalogue is visible. The last usable result is cached. The feed depends on public page markup and network access. The editorial selection does not certify local availability.
- Choose the city in the header to search, type a location, or select **Use my location**. This requires HTTPS or localhost, a browser that supports geolocation, and permission. Rounded coordinates go to BigDataCloud. The browser saves only the selected city. Mumbai is the initial demo city.
- The cinema directory is a snapshot. Links open the operator’s site or a targeted showtime search. Google Maps provides broader coverage. Use the operator’s site for current venues, prices, dates and tickets.
- Only the explicitly marked demo schedule enters the simulated 3D booking flow. A separate city identifier keeps local demo seat reservations apart.

## December 2026 upgrade

See [the engineering report](ENGINEERING.md) and the earlier [release](RELEASE.md) and [rendering](UPGRADE.md) reviews for measured rendering costs, compatibility, testing and limits. The same six pages, demonstration checkout and browser storage keys are retained.

- Search, genre, language and release tabs are reflected in the current catalogue URL. Use **Clear filters** to reset a search. The date is also retained when returning from seat selection.
- The desktop booking panel lists each section, row range and price. The smaller layout uses a compact tier strip and scrollable selected seats. Each selected seat has a separate preview and remove action.
- Low and Medium start with the standard and distant chair models. High and Ultra enable the close-up model. Switching profiles keeps the current seats and camera.

## Run locally

Use Node.js 20.19 or later on the 20.x line, or Node.js 22.12 or newer, with npm. Vite serves the six HTML pages and resolves the JavaScript modules.

```sh
npm ci
npm test
npm run dev
```

Open `http://localhost:3000/`. The **3D Cinema** link opens the Ramayana auditorium directly. For the full flow, use **Book tickets**, choose a date, venue and time, select seats, and use either demo payment option at checkout. Print your ticket, download a PNG or save the demo show as a private calendar event. Calendar downloads use Indian Standard Time for INR tickets.

## Deploy

```sh
npm run build
npm run preview
```

Deploy the contents of `dist/`, including its license notices, to a static HTTPS host. Keep the six HTML files and the `assets/` directory together, and leave `index.html` as the directory entry point. Vite emits relative asset paths, so the site also works under a subdirectory. Serve the directory over HTTP or HTTPS. No database, payment credentials, API keys or server functions are needed. The project archive includes a built `dist/` as well as the editable files.

## Auditorium and controls

- **Find seat** groups rows A–L by section. Choose a row and use **Add seats** to select or deselect chairs, or **Preview seats** to compare sightlines without changing the total. The row and number dropdowns also support direct entry. Choose All rows to return to the sections.
- A seated view shows the distance to the screen centre and the horizontal angle covered by the screen edges. This readout disappears in lights-off mode or when the viewport is too small.
- Drag to orbit. Right-drag or use two fingers to pan. Scroll or pinch to zoom.
- Tab to the canvas. Use the arrow keys to rotate, Shift plus arrow keys to pan, plus or minus to zoom and Home to reset.
- Use the play control under the auditorium to start or stop the screen trailer. Trailers start muted. Use the speaker button while a trailer is playing to turn sound on or off. With reduced motion enabled, start playback using the play button. If a provider blocks playback, the screen stays dark and the show summary offers the original trailer link.
- Tap or click a chair to see its seat number, tier, price and availability. The arrows move one seat within the row. Select **Add** to confirm. Use **Preview** next to a selected seat to see its view. Use **×** beside that number to remove it.
- Open **Preview seats in 3D** from Home or **Preview seats** in the film’s demo schedule. Choose a chair or use **Find seat** and the row and number selectors. **Preview** opens the camera without adding a ticket. Use the left and right comparison buttons, or press `[` and `]`, to skip to adjacent available seats. **Add seat** includes the seat in your total. The back arrow returns to the previous auditorium view.
- In a seat preview, choose **Turn lights off** to dim the auditorium while keeping the cinema screen and aisle lights visible. Choose **Turn lights on** to restore the lighting.
- On phones, the 3D auditorium opens above a compact selection tray. Use **Find seat** to choose a row and an exact seat number. In Overhead, look for the row letters and zoom in to reveal seat numbers. The cart stays available in fullscreen. On the home screen, swipe the featured artwork to switch films and use the filter icon to search or filter by genre and language.
- Use **Graphics options** for automatic detection, four quality profiles, or a short frame-rate sample. Use the fullscreen control to expand the theatre. Reduced-motion preferences replace camera flights with direct transitions.

The room is about 17 by 27 metres. Rows are 1.45 metres apart, with 28.7 cm risers and roughly 76 cm seat centres. The widescreen is 15.2 metres wide. The seated camera frames the screen from the chosen chair and adjusts to portrait or landscape. The seated camera is about 1.19 metres above each platform, with a slight forward offset from the seat back. The walkthrough camera stays inside the room. Overhead mode removes the visible ceiling when the camera rises above it.

## Source layout

| Path | Responsibility |
| --- | --- |
| `index.html`, `movies.html` | Featured film carousel and movie directory |
| `movie-details.html` | Film details, teaser, venue and showtime selection |
| `booking.html`, `js/booking.js` | Seat-number selection, viewer controls and booking summary |
| `js/auditorium.js`, `js/seat-batches.js` | Geometry, visible instance lists, levels of detail, lighting, screen and material maps |
| `js/camera.js`, `js/seat-interaction.js` | Camera states, transitions, raycasting and seat hit detection |
| `js/saved.js` | Browser-local movie bookmarks and storage synchronization |
| `js/seat-groups.js`, `js/group-finder.js` | Adjacent-seat search and finder controls |
| `js/renderer.js` | WebGL, quality profiles, resize, recovery and frame-rate sampling |
| `js/data.js`, `js/seats.js`, `js/booking-store.js` | Movie and seat data, pricing, inventory and local persistence |
| `checkout.html`, `ticket.html` | Demo payment, QR code, ticket history, PNG and print |
| `assets/` | Original GLB geometry, compressed maps and poster art, teaser, and font licenses |
| `scripts/` | Seat model generator and Chromium verification scripts |

The seat GLBs were created for this project. To regenerate them, run the following commands. The three models share the same dimensions. The distant model omits subpixel trim and cup details.

```sh
node scripts/generate-seat.mjs
node scripts/generate-seat.mjs --light
node scripts/generate-seat.mjs --distant
```

Temporary selections use SessionStorage. Final bookings use LocalStorage, and availability is scoped to film, venue, date and time. Other tabs using the same origin refresh their inventory when a booking changes. On browsers supporting Web Locks, checkout serializes the final availability check and save across tabs.

## Scope and limitations

- The Indian films are real. The two Mumbai demo venues, their screenings and ticket prices are fictional and share one auditorium model. Show dates use India Standard Time. New receipts are in INR. Earlier demo receipts retain their saved USD amounts. Ticket QR codes encode a locally generated booking ID.
- Payment is simulated and collects no payment credentials. Booking data, including the entered guest name and email, stays in this browser. Tickets are available on that browser and origin. There is no email delivery, real venue inventory or box-office validation service.
- The auditorium uses modeled geometry, CC0 surface maps and a designed lighting setup. It is an architectural visualization of a fictional room, with simplified furnishings and baked contact shadows. Its screen displays the publisher’s trailer when available and stays dark until video playback is ready.
- Cine uses Disney’s directly published video for Avengers: Doomsday when available. YouTube trailers use a passive embedded player with controls disabled, and YouTube can still show its own branding, notices, or overlays. Playback depends on streaming access in the visitor’s browser. The older fictional demonstration route retains its bundled silent teaser.
- See [Testing results](TESTING.md) for the browser configuration, frame-rate measurements and verification coverage. See [Asset credits](CREDITS.md) for licensing and the reference.

## Reproduce browser checks

Start the production preview and install Playwright locally for the verification scripts.

```sh
npm install --no-save playwright
npx playwright install chromium
node scripts/browser-smoke.mjs
node scripts/browser-3d.mjs
node scripts/browser-touch.mjs
node scripts/browser-projection.mjs
node scripts/browser-mobile-booking.mjs
node scripts/browser-saved.mjs
node scripts/browser-groups.mjs
```

Set `CHROMIUM_BIN` to use an existing Chromium executable. Set `SOFTWARE_WEBGL=1` to run the 3D script with SwiftShader. Set `SCREENSHOTS_DIR` to save screenshots. For another preview URL, set `CINEVIEW_URL` to its directory URL, including the final slash.

## Marvel collection

Open the banner above the Top 30 or visit `movies.html?status=marvel`. The collection covers all 39 released MCU features as of 19 December 2026, 13 earlier X-Men films and three earlier theatrical Fantastic Four releases. Avengers: Secret Wars is listed as upcoming. The series filters overlap. For example, Deadpool & Wolverine belongs to both the MCU and X-Men. Earlier Fox releases are separate from the MCU. The collection excludes television, shorts and unreleased productions without a confirmed theatrical date.

The collection is editorial. Add records in `js/marvel-films.json` or tag existing records in `js/marvel.js` to preserve their booking IDs. Run `node scripts/browser-marvel.mjs` with Playwright and the preview server running to verify the collection.

## Doomsday effect

The silent animation plays automatically on the first regular homepage visit for this edition of the intro in each browser. On later visits, press the floating green Doom icon at the bottom center of the homepage to play it again. Four universe emblems complete three revolutions while steel gauntlets rise, then collide into green dust before “DOOMSDAY IS HERE” appears. The intro returns to the homepage on its own. Close and Escape dismiss it immediately. Skip jumps to the reveal. To play it again, tap the floating Doom icon.

Autoplay skips browser history returns, deep links and filtered results. It loads separately from the catalogue and pauses in hidden tabs. Reduced motion keeps the launcher still and shows the title directly. Run `node scripts/browser-doomsday.mjs` with Playwright and the preview server to test the effect.
