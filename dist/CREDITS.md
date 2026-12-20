# CineView asset credits

| Asset | Origin and permissions |
| --- | --- |
| Cinema chair geometry and three GLB files | Original geometry made for CineView. The source generator is in `scripts/generate-seat.mjs`. |
| Auditorium, exit sign texture, contact and light decals, and favicon | Original geometry and graphics made for CineView. |
| Upholstery maps | [Fabric 032](https://ambientcg.com/view?id=Fabric032) by ambientCG, released under CC0. The albedo, OpenGL normal and roughness maps were downsampled and converted to WebP. |
| Carpet maps | [Carpet 012](https://ambientcg.com/view?id=Carpet012) by ambientCG, released under CC0. The albedo was desaturated and adjusted. The included albedo, OpenGL normal, roughness and AO maps were downsampled and converted to WebP. |
| Original demo film artwork | Original fictional artwork made for CineView using OpenAI image generation. The original demo routes remain accessible through saved links. |
| Teaser | Original silent edit made from the supplied CineView artwork. |
| DM Sans, Cinzel and Oswald | [Cinzel](https://github.com/google/fonts/tree/main/ofl/cinzel),  [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) and [Oswald](https://github.com/google/fonts/tree/main/ofl/oswald) via Google Fonts under the SIL Open Font License 1.1. License texts are included in `assets/fonts/`. |
| UI icons | [Lucide](https://lucide.dev/license), ISC with accompanying MIT notices for inherited Feather icons. |
| Runtime packages | [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) and [node-qrcode](https://github.com/soldair/node-qrcode/blob/master/license), MIT. |
| Build tools | [Vite](https://github.com/vitejs/vite/blob/main/LICENSE), MIT. |

The [supplied reference clip](https://lnkd.in/p/gRRXAFTR) was consulted for the interaction pattern. It shows an overview, seat or section selection, a camera flight, and a seated stadium view with purchase context. CineView builds its own cinema and uses the same general interaction. The LinkedIn clip and its artwork are excluded from the project.


## Indian film catalogue

The movie cards load publisher-hosted posters from Bollywood Hungama, with a second size available if the first image fails. The current catalogue links to promotional artwork published by [DNEG](https://www.dneg.com/our-work/ramayana), [Bollywood Hungama](https://www.bollywoodhungama.com/movies/) and [BookMyShow](https://in.bookmyshow.com/movies/ramayana/ET00451914). The Ramayana hero uses DNEG’s unlettered promotional banner. Film artwork and trailers are served by their publishers and are not included as media files in the source archive.

Official preview links and catalogue artwork URLs for each film are in `js/india-films.js`. Ramayana’s Hindi trailer is published by World Of Ramayana and linked by DNEG. The King clip is its released date announcement.

## Public release and cinema directories

- The 2026 Top 30 uses [India box office data](https://www.bollywoodhungama.com/box-office-collections/) and [Moviebuff](https://www.moviebuff.com/) film pages for release information, poster artwork, the Jailer 2 banner and trailer links. Individual film URLs are in the film records.
- [Bollywood Hungama](https://www.bollywoodhungama.com/movies/) supplies the current and upcoming editorial selections, release dates and links to publisher-hosted posters. [Moviebuff](https://www.moviebuff.com/) lists trailers for the added catalogue titles. New blockbuster posters are linked directly from Moviebuff. Each entry in `js/blockbusters.json` includes the film page with its trailer. The wide covers for Dhurandhar: The Revenge and RRR come from their Bollywood Hungama film pages. The 19 December 2026 release snapshot in `js/recent-films.json` uses [release data](https://www.bollywoodhungama.com/box-office-collections/) and Moviebuff or Bollywood Hungama promotional links where available. Earlier titles remain in `js/popular-films.json`.
- The directory in `js/cinemas.json` uses venue names and city information from the [Moviebuff theatre directory](https://www.moviebuff.com/directory/theatres), supplemented by a curated set of Indian cinemas. [PVR INOX](https://www.inoxmovies.com/sitemap.xml) provides city and film session links. These listings are a snapshot and may change. CineView does not sell tickets for those operators.
- [BigDataCloud](https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api) provides browser-based city lookup. Google Search and Maps open externally for additional cinema locations and showtime searches.

## Marvel film collection

- Release information and trailer IDs were cross-checked with [Cinemeta](https://v3-cinemeta.strem.io/manifest.json) and YouTube metadata. Film groupings follow the [MCU feature list](https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_films).
- Posters and background stills are remotely hosted by [MetaHub](https://images.metahub.space/) and Moviebuff. The collection banner uses the Infinity War backdrop. Images and trailers belong to their respective owners, including Marvel Studios, Disney, 20th Century Studios, Sony and Universal. CineView is independent and unaffiliated. Remote assets require an internet connection and may be unavailable in some regions.
- Avengers: Doomsday uses the matching portrait poster and wide backdrop hosted by [TMDB](https://www.themoviedb.org/movie/1003596-avengers-doomsday/images/backdrops) and the title artwork from [Disney Movies](https://movies.disney.com/avengers-doomsday). The images load from their respective CDNs. This product uses TMDB but is not endorsed or certified by TMDB.

## Homepage Doomsday animation

The supplied Google Search screenshots and recording, along with the [Cosmic Marvel recording](https://x.com/cosmic_marvel/status/2113627054063436129), were visual references for the Doomsday animation. CineView uses a generated comic-style gauntlet sprite, a drawn hooded launcher icon, and Canvas drawings of the Avengers, Fantastic Four, X-Men and Wakanda emblems with original collision effects. The former 3D mechanical hand is archived with its Blender source (`scripts/render-hands.py`).
