# Yearstrip design

Yearstrip turns about 150 photos into a 20-page seamless Instagram carousel with a scrapbook look. It is free, has no accounts, and keeps photos in the browser.

This document describes the shipped app. The source of truth is `index.html`, `styles.css` and `app.js`. If this file and the code disagree, the code wins; fix this file. `design/editor.png` shows an earlier build, so don't measure from it.

**Units.** Interface sizes are CSS pixels. Sizes on the strip are *strip units*: every page is 1080 units wide, whatever the zoom. One unit is one pixel in the exported JPEG.

## 1. The idea

The interface is a photographer's cutting table. A long strip of scrapbook paper lies on a green cutting mat, with prints taped to it and dashed lines where it will be cut into pages.

- **The strip is the main thing on screen.** All pages are one continuous picture. Seams are shown, and some photos cross them on purpose.
- **The scrapbook has the personality; the controls don't.** Tape, handwriting, tilt and paper texture belong to the strip. Controls are pale, flat and plain.
- **The app does the first draft.** Photos are placed automatically. The user shuffles, locks what they like and adjusts the rest.
- **Edits are safe to try.** Every edit to the strip can be undone, up to 100 steps.

## 2. Color

### Interface tokens

Defined on `:root` in `styles.css`.

| Token | Value | Job |
|---|---|---|
| `--chrome` | `#f3f6f5` | Page background, top bar, map row |
| `--chrome-2` | `#e6ebe9` | Hover fill, tab track, progress track |
| `--card` | `#fff` | Default button fill. Panels, dialogs and the control row use `#fff` directly |
| `--line` | `#cfd7d4` | Borders and dividers |
| `--ink` | `#1a2421` | Text, selected segments, switches that are on, slider thumbs, tooltips, toast |
| `--ink-2` | `#52605b` | Secondary text, unselected tabs and segments |
| `--mat` | `#48635a` | Cutting mat behind the start screen, strip and preview |
| `--mat-ink` | `#eef4f1` | Text on the mat |
| `--red` | `#cf2f26` | Primary action, selection, position (see below) |
| `--red-2` | `#b0241c` | Primary hover, error text, "without a date" text |

The mat has two grids of 1px white lines: `#ffffff14` every 120px and `#ffffff0a` every 24px.

Other fixed colors:

| Value | Where |
|---|---|
| `#1f7a4d` | Green check on finished export pages and "Your strip is ready". Nowhere else |
| `#83918c` | Switch that is off |
| `#b3beba` | Slider track |
| `#b6c0bc` | Inactive preview dot |
| `#121816` | Phone body in Preview |

`--mat-2` (`#3d564e`) and `--red-soft` (`#fbe6e4`) are defined but unused.

### Paper colors

Defined in `PAPERS` in `app.js`. Sugar paper is the default.

| Key | Name | Value |
|---|---|---|
| `sugar` | Sugar paper | `#93a7b0` |
| `kraft` | Kraft | `#b3926b` |
| `graph` | Graph paper | `#f4f7f8`, with `#8fb6cc70` lines |
| `black` | Black card | `#232625` |
| `moss` | Moss | `#7c8f6f` |
| `pink` | Pink card | `#e2a9b0` |

### When red is allowed

Red means "act here", "this is selected", "you are here" or "this needs you". Current uses:

- **Act:** the primary button (Shuffle, Choose photos, Download all, the confirm button in a dialog).
- **Selected or kept:** the photo outline and its handles, highlight stars, active locks, picked photos in the undated panel.
- **Position:** the map window, the current preview dot, progress bars.
- **Target:** the drop zone while files are over it, and the photo under the pointer during a swap.
- **Needs you:** the "without a date" button and error text.

The logo mark also has red cut lines. Don't use red for decoration, headings or ordinary icons. Striped tape has its own red, `#d9483be0`, which is part of the scrapbook.

## 3. Type

| Face | Used for | Fallbacks |
|---|---|---|
| **Bricolage Grotesque** (`--ui`) | All interface text | Avenir Next, Segoe UI, sans-serif |
| **Reenie Beanie** (`HAND` in `app.js`) | Month labels and the title label, drawn on the strip | Bradley Hand, Segoe Print, cursive |

The handwriting never appears in the interface. The CSS also defines `--hand`, but the strip is drawn on canvas and reads `HAND`, so change the font there.

Base text is 500 weight, 14px, line height 1.5.

| Size | Weight | Where |
|---|---|---|
| `clamp(34px, 4.4vw, 60px)` | 600 | Start headline |
| 40px | 600 | Export headline |
| 28px | 600 | "Drop to add your photos" overlay |
| 24px | 600 | Dialog headings |
| 22px | 600 | "Drop your photos here" |
| 20px | 700 | Wordmark, the only 700 in the app |
| 19px | 600 | Undated panel heading |
| 18px | 600 | Export finished message |
| 17px | 500 | Start introduction |
| 16px | 600 or 500 | Large buttons (600 when primary), export introduction (500) |
| 15px | 600 | "Your post" in Preview |
| 14px | 500 | Buttons, labels, body text. Primary buttons and the current tab are 600 |
| 13px | 500 | Saved note, small print, preview counter |
| 12px | 500 or 600 | Tooltips (500), page numbers when zoomed out (600) |

Headings use line height 1.1 and tracking from -.02em to -.035em. Changing numbers (page counts, progress, the preview counter) use tabular figures.

On the strip, month labels are 76 units. The title starts at 190 units and shrinks to fit 690 units wide.

## 4. Layout

The app fills the window and the page itself doesn't scroll. The top bar is always there; one of four views sits below it.

### Top bar

56px high, in three columns:

- **Left:** wordmark, setup button ("20 pages, 4:5"), "without a date" button when needed, saved note.
- **Center:** Arrange, Preview and Export tabs. Hidden on the start screen.
- **Right:** shortcuts, undo, redo, Add photos, Shuffle. Arrange only.

### Views

| View | Contents |
|---|---|
| **Start** | On the mat: headline, a full-width strip as the drop zone (`clamp(290px, 44vh, 400px)` high) with sample prints at both ends, then page count, format and a row of small page outlines |
| **Arrange** | Work surface, map row, control row, stacked top to bottom |
| **Preview** | On the mat: a phone frame with a screen up to 372px wide, round previous and next buttons, dots, a counter and "Edit this page" |
| **Export** | On the pale background, up to 1280px wide: a 320px summary column and a grid of page thumbnails at least 124px wide |

Preview opens at the first page in view in Arrange. "Edit this page" goes back to the page being previewed.

### Arrange in detail

**Work surface.** Takes all spare height. The strip has at least 40px of mat at each end. Each page has a number, a shuffle button and a lock above it. Drag the mat or empty paper to move along. The mouse wheel scrolls sideways when the strip fits the height.

**Zoom.** Runs from the whole strip to full size (1 unit = 1px) or fit-to-height, whichever is larger. It opens at 82% of fit-to-height. Below 112px per page the strip goes *tiny*: page shuffle buttons, unlocked page locks, photo badges and handles are hidden. A locked page still shows its lock.

**Map row.** Current pages on the left, the whole strip in the middle (up to 64px high), zoom controls on the right. A red window shows what's in view. Locked pages have a red dot.

**Control row.** Paper, photo style, messiness, months, title. Everything here changes the whole strip. Actions on one photo belong in the photo toolbar.

### Breakpoints

| Width | Changes |
|---|---|
| **1180px and below** | "Add photos" becomes icon only and the saved note is hidden. The export summary narrows to 270px. Gaps in the map and control rows tighten |
| **760px and below** | Tabs move to a second row in the top bar. The control row becomes one line that scrolls sideways. The map takes its own line. Export becomes one column. Icon buttons grow to 40 × 44px, and the round preview buttons shrink to 44px |

## 5. The strip

`drawStrip` draws the editor, map, preview, thumbnails and exported files. **Anything that should appear in the export must be drawn there.** Anything that shouldn't (cut lines, badges, selection) is HTML laid over it. The map adds its own cut marks and lock dots.

Pages are 1080 units wide. Height depends on format: 1350 for 4:5 (default), 1080 for square, 1440 for 3:4. A strip has 2 to 20 pages.

### Paper

A flat color with fine light and dark fibres on top. Graph paper adds a line every 54 units. Both patterns divide evenly into the page width, so they run across cuts without a break.

### Photo styles

| Style | Border | Tape |
|---|---|---|
| **White border** (default) | `#fcfcfa`, 4.6% of the short side, kept between 9 and 26 units | Two corners on big photos; one strip on about 20% of the rest |
| **Taped** | None | Two corners on big photos and about 40% of the rest; one strip on the others |
| **Plain cut** | None | None |

### Tape

Tape is 80 to 170 units long, with slightly ragged ends. About 60% of pieces are plain masking tape (`#ece7cfcc`). The rest have white diagonal stripes on red (`#d9483be0`), blue (`#3d7ea6e0`) or yellow (`#f0c23ce6`). Each photo stores a seed, so its tape looks the same on every redraw.

### Shadows

Shadow color is `rgba(14,20,18,.42)`, always falling down and slightly right.

| | Blur | Down | Right |
|---|---|---|---|
| Big photo | 26 | 11 | 2 |
| Other photos | 17 | 7 | 2 |

The map, and animations that move more than 10 photos, use a flat offset shadow (`#10181530`) for speed.

### Rotation and messiness

Messiness runs from 0 to 100 and starts at 38. It scales each photo's own stored tilt and offset, so moving the slider loosens or tightens the same layout instead of making a new one.

| | At 0 | At 100 |
|---|---|---|
| Big photo tilt | 0° | up to 5° either way |
| Other photo tilt | 0° | up to 14° either way |
| Other photo offset | 0 | up to 32 units each way |

Big photos never get an offset. Photos moved by hand keep their exact position. Rotation set by hand is added on top.

### Labels

- **Month labels:** handwriting in `#1a2421` on a cream strip (`#efead6`), 78 units high, tilted up to 2.7°. One per month.
- **Title label:** handwriting on a torn white label (`#fdfdfb`) with one piece of tape, near the bottom of page 1. The default is "my year in pics", with a limit of 32 characters. Page 1 keeps space for it and gets fewer photos.

### Cut lines

A 2px dashed line in white and dark ink, extending 12px above and below the strip. Cut lines appear only in Arrange and on the map.

An automatically placed photo either clears a cut by at least 14 units or crosses it with at least 30% of its width on each side. When a photo is dropped by hand the limit is 16%, and the app nudges it clear if needed. Holding Alt while dropping skips the nudge.

## 6. Layout rules

Keep these when changing the placement code.

1. **Date order.** Photos run by calendar month, then by time. Within a month a photo can sit up to 260 units out of order for free; beyond that, and for any mix-up between months, the placement cost rises. The user can choose file name order instead.
2. **Each month owns its pages.** In date order, when there are at least as many pages as months, every month gets its own pages and busier months get more. A photo can overlap the next page, but its center should stay on its month's pages. With fewer pages than months, months share.
3. **One big photo per page or pair of pages.** Smaller prints cluster around it. Groups are calm, regular or dense, so the rhythm varies.
4. **Highlights stay big.** A photo the user stars is big after every shuffle. Several highlights in one group each get smaller so they fit. A photo the user made smaller isn't picked as the big one again unless they star it.
5. **The middle of a big photo stays clear.** Placement strongly avoids the central 66% of it. If there is no room, the smaller print goes underneath.
6. **Labels avoid the middle of photos,** because that's where faces are. Each month label tries 405 spots on the first page of its month. Covering the middle of a photo costs most, and covering a big one costs more still. It also avoids the title and other labels.
7. **Locks are respected.** Shuffle leaves locked photos, and every photo touching a locked page, where they are. Changing page count, format or order lays everything out again and clears locks.
8. **New photos disturb little.** They go beside their neighbors in time and only those pages change. If a page would pass 12 photos, the unlocked part of the strip is laid out again.
9. **Never guess a missing date.** Undated photos wait off the strip until the user picks a month.

Rules 1, 2, 5 and 6 are weighted costs, not hard limits. A crowded strip can still break them.

Resizing or moving a photo by hand doesn't protect it from Shuffle. A lock does.

## 7. Components

Shared shape: `--r` (6px) corners on controls, 8px on the photo toolbar, toast and tab track, 10px on dialogs and the undated panel. Icons are outlines with a 1.75 stroke, 18px by default. Only an active star is filled.

### Buttons

| Type | Look | Use |
|---|---|---|
| Default | White, `--line` border, 36px high | Secondary actions |
| Primary | Red, white 600 text | The main action in a view or dialog |
| Large | 48px high, 16px text | Choose photos, Download all |
| Quiet | No fill or border | Low-emphasis actions such as Whole strip |
| Icon | 36 × 36px, no border | Needs an accessible name; most have a tooltip |
| Round | 52px white circle | Previous and next in Preview |

- **Hover:** fill changes to `--chrome-2`; primary changes to `--red-2`.
- **Pressed:** default, primary and icon buttons move down 1px.
- **Disabled:** 42% opacity and a not-allowed cursor.

### Choices and settings

| Component | Look | States |
|---|---|---|
| **Segmented control** | White box, 32px segments, real radio inputs | Selected: `--ink` fill, white text. Hover: `--chrome-2` |
| **Switch** | 34 × 20px track, 14px knob | Off `#83918c`, on `--ink`; the knob slides 14px. Turning Title off disables its text field |
| **Slider** | 4px track, 110px wide, dark thumb with a white ring | Messiness says Tidy, Relaxed, Messy or Chaotic to screen readers |
| **Paper swatch** | 30px square, 4px corners | Selected: white gap, then an `--ink` ring |
| **Page stepper** | Minus, number, plus | Buttons disable at 2 and 20 |

### Selected photo

Selecting a photo adds a 3px red outline with a white halo.

- **Toolbar:** a white bar above the photo, or below or over it when there's no room. It holds date, star, Make smaller (big photos only), Swap, Rotate left, Rotate right, Bring forward, Lock and Remove. It hides while a photo is being moved and during a swap.
- **Resize corner:** a 20px white square with a 3px red border, bottom right. It keeps proportions. The smallest side stops at 140 units; the limits are 1700 units wide and 96% of page height.
- **Drag handle:** a 28px white circle below the photo that rotates it. To move a photo, drag the photo itself; there is no separate move handle.
- **Swap:** the pointer becomes a crosshair, the photo under it gets a red outline, and a dark bar says "Pick a photo to swap with" with a Cancel button.

### Badges

Badges are HTML, so they are never exported.

| Badge | Position | Look | Meaning |
|---|---|---|---|
| **Highlight star** | Bottom left | 22px red circle, filled white star | Stays big when shuffled |
| **Date badge** | Top left | 20px `--ink` circle, white clock | The date came from WhatsApp or was estimated from the file number |
| **Lock** | Top right | 20px white circle, red lock | Shuffle won't move it |

The star button says "Highlight" on a small photo, "Keep it big" on a big one and "Stop keeping it big" when it's already on. The date badge goes away once the user sets a date.

### Undated panel

A 300px white panel at the right of the work surface, headed "When were these?". It opens by itself when new photos have no date, and from the red-outlined "without a date" button in the top bar.

The user selects photos in a three-column grid, sets the year, then presses a month. Selected photos get a red outline. Month buttons are disabled until something is selected. "Order everything by file name instead" is the way out.

### Dialogs

Native `<dialog>` elements, up to 440px wide with 28px padding, over a dark backdrop (`#16221ea8`). There are four: Strip setup, Start over?, When was this taken? and Shortcuts. Confirm is red and on the right; the first button sits apart on the left.

### Toast

A dark bar near the bottom center. It stays for 3.5 seconds, or 7 seconds when it has a button such as Undo. A new toast replaces the old one.

### Export progress

1. **Ready:** size, type, photo count and "Download all". A red note appears if undated photos are missing from the strip.
2. **Working:** "Making page 7 of 20", an 8px red bar and Cancel. Each thumbnail's download icon becomes a green check as its page finishes.
3. **Done:** a green check, the ZIP size, "Save the ZIP again" and "Keep arranging".
4. **Failed:** a plain explanation, and the download button comes back.

Clicking a thumbnail downloads only that page.

## 8. Motion, keyboard and accessibility

### Motion

| What | Timing |
|---|---|
| Hover, switches, tooltips, dots | 160ms (`--fast`) |
| Photos moving to a new layout | 380ms, slowing at the end |
| Preview page change | 300ms, `cubic-bezier(.2,.8,.3,1)` |
| Progress bars | 120ms, linear |

Changing paper or photo style doesn't animate, because nothing moves.

**Reduced motion:** CSS transitions are off, photos jump to their new places, scrolling is instant and preview pages switch without sliding.

### Keyboard

These work in Arrange, except while typing in a text field or with a dialog open.

| Key | Action |
|---|---|
| `,` and `.` | Previous or next photo, in order |
| Arrow keys | Nudge the selected photo 12 units (48 with Shift). With nothing selected, left and right move one page |
| `B` | Highlight a small photo, or make a big one smaller |
| `L` | Lock or unlock the photo |
| `Delete` or `Backspace` | Remove the photo |
| `S` | Shuffle the strip |
| `+` and `-` | Zoom |
| `Ctrl` or `⌘` + `Z` | Undo; add Shift to redo. `Y` also redoes |
| `Esc` | Cancel a swap, or deselect |

In Preview, left and right arrows change page. On the map, arrows move one page, Page Up and Page Down move four, and Home and End go to the ends.

### Focus

- The focus ring is 3px in `--ink` with a white edge. On the mat it switches to white with a dark edge.
- All photos share one tab stop. Tab enters at the selected or first photo; `,` and `.` move between them.
- Starting an export moves focus to Cancel, then to "Save the ZIP again" when it finishes. Closing the undated panel returns focus to its button.

### Screen readers

- Each photo has a name with its label, date, page and state, such as "highlighted" or "locked".
- Toasts and most edits are announced through a live region.
- The map is a slider that reads "Page 3 of 20". Months and Title have the switch role. Locks and photos report whether they are pressed.
- Export progress is a progress bar, and export failures are alerts.

### Known gap

Resizing to an exact size needs a pointer. From the keyboard, a photo can only be made big or small.

## 9. Voice

Short, plain and friendly, in sentence case. Say what happened, then what to do next if anything.

| Situation | Text in the app |
|---|---|
| Invitation | "Drop in about 150 photos. They get laid out for you, ready to swipe." |
| Confirmation | "Highlighted. It stays big when you shuffle." |
| Automatic change | "Nudged clear of the cut" |
| Blocked | "Everything is locked. Unlock a page to shuffle it." |
| Uncertainty | "WhatsApp date: when it was sent, not taken" |
| Error | "Couldn't make page 3. Try again." |
| Destructive choice | "Start over?" with "Keep my strip" and "Start over" |

- Use everyday words: *strip*, *page*, *cut*, *paper*, *photo*, *big*. Avoid *canvas*, *asset*, *slide*, *layer* and *hero*. (The code says `hero`; the interface doesn't.)
- Name buttons by what they do: "Lay it out", "Keep arranging", "Use 8 pages".
- Give errors a next step. Don't blame the user or joke.
- No exclamation marks.

## 10. What changed from the mockup

The palette, typefaces, four views, strip drawing style and overall layout carried over. `design/mockup.html` is the mockup.

| Area | Mockup | Shipped |
|---|---|---|
| **Dates** | Date taken, then file date | Never uses file dates. Adds WhatsApp and file-number dates, a clock badge and an editable date |
| **Undated photos** | Not handled | Wait in their own panel until given a month |
| **Order** | Date only | Date taken or file name |
| **Months** | Could share pages freely | Each month owns its pages when there are enough |
| **Big photos** | "Make bigger", which a shuffle could undo | Star highlights that survive shuffles; "Make smaller" is remembered |
| **Resizing** | Big or small only | Adds the red resize corner |
| **Month labels** | 12 candidate spots, avoiding big photos only | 405 spots, avoiding the middle of every photo |
| **Adding photos** | Laid out the whole strip again and cleared locks | Changes only nearby pages and skips duplicates |
| **Saving** | None; closing the tab lost the work | Autosaves the user's own photos in the browser, with a "Saved" note. The sample strip isn't saved |
| **Export** | Summary and ZIP | Also warns about photos left off the strip |
| **Files** | One HTML file | Separate HTML, CSS, fonts and scripts |

## 11. Do and don't

**Do**

- Keep the strip the largest and most colorful thing on screen.
- Draw exported things in `drawStrip`, and editing aids as HTML on top.
- Use the existing tokens, and `--r` for control corners.
- Make every edit to the strip undoable by going through `change()` or `remember()`.
- Check new strip elements on all six papers and across a cut.
- Give each new animation a reduced-motion path. Canvas and scripted motion must check `calmMotion`, because the CSS rule doesn't cover them.

**Don't**

- Don't use handwriting, tape, tilt or paper texture in the controls.
- Don't use red for decoration, or put two primary buttons in one view.
- Don't hide the cut lines in Arrange, or let them reach the export.
- Don't invent a date. Mark an uncertain one, or ask.
- Don't add accounts, upsells, or anything that sends photos away from the browser.
