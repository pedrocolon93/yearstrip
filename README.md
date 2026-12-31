# Yearstrip

Turn a year of photos into one long scrapbook strip, cut into up to 20 pages that swipe seamlessly on Instagram. Drop in about 150 photos and they're placed for you in date order. No account, no cost, and your photos never leave your browser.

**[Open Yearstrip](https://yearstrip.pedroacolon.com)**

![Arranging photos on the strip, with one photo selected](docs/arrange.png)

- **Automatic layout** in date order, with each month on its own pages when there's room
- **Shuffle** the whole strip or one page, and lock what you like
- **Highlight** favourites so they stay big, or drag, resize, rotate and swap by hand
- **Six papers, three photo styles**, tape, month labels and a handwritten title
- **Preview** the swipe, then **export** numbered JPEGs in 4:5, square or 3:4

| Start | Preview | Export |
|---|---|---|
| ![Start screen](docs/start.png) | ![Swipe preview in a phone frame](docs/preview.png) | ![Export screen with all 20 pages](docs/export.png) |

The screenshots use the drawn sample photos built into the app.

## Use it

Open the hosted copy, or `index.html` in Chrome (double-click it). Drop in your photos, shuffle until you like it, then **Export** for a ZIP of numbered 1080 × 1350 JPEGs.

- **Order:** camera date, then a date in the file name (including WhatsApp names), then the file number next to dated neighbours. Photos with none of these wait under "without a date" until you pick their month. File dates are never used. Each month gets its own pages when there are at least as many pages as months, and time zones are used to line up photos from different cameras.
- **Clock badge:** the date came from WhatsApp (when it was sent) or was estimated. Click the photo, then its date, to change it. Badges are not exported.
- **Highlights:** click a photo, then the star, to make it big and keep it big through every shuffle. Drag its red corner to resize any photo by hand.
- **Saving:** your strip is kept in this browser, at the address you opened it from. Clearing site data removes it. Originals are never changed.
- **Exported dates:** each page carries a date taken, 2 seconds after the page before it, so Photos keeps them in swipe order after import. The last page gets the time you opened Export. Apps that list newest first show the last page first.
- **HEIC:** needs a browser that can open it, such as Safari. Otherwise export as JPEG first.

## Files

`dates.js` finds dates, `store.js` saves the strip, `visits.js` counts visits, `app.js` does layout, editing, preview and export. Run the date tests with `node --test`.

`DESIGN.md` describes the look and behaviour. `design/mockup.html` is the original OpenDesign mockup, and `design/editor.png` shows an early build with the drawn sample photos.

## Hosting

Put `HOST=` (the server) and `KEY=` (its SSH key file) in `deploy.env`, which stays out of git. Then `./deploy-lightsail.sh` copies the app to the shared Lightsail box and rebuilds its container (port 3002). The shared proxy in the appNavigator repo gives it HTTPS, at the address in `yearstrip.caddy`, and App Navigator lists it from the labels in `docker-compose.yml`.

The hosted copy tells App Navigator when it is opened and when a ZIP is exported, plus whether it's that browser's first visit of the day. Nothing about the photos is sent, and only daily totals are kept. Copies opened from a folder send nothing.

Each address keeps its own saved strip, so a strip started on one address won't show up on another.

## License

MIT, see `LICENSE`. The bundled fonts, Bricolage Grotesque and Reenie Beanie, are under the SIL Open Font License; their texts are in `licenses/`.
