# PIXORA — Final Quality Audit & Experience Polish

Date: 12 December 2026
Method: full source inspection of every HTML/CSS/JS file, plus automated
browser testing with headless Chrome (puppeteer-core) against a local HTTP
server — 37/37 checks passed, zero console errors. Screenshots and a
generated print PDF were inspected visually.

## 1. Issues found

1. **Print CSS bug (critical):** the old `@media print` rule
   `body>.print-summary{display:none!important}` had higher specificity
   than the rule that was supposed to show it, so the printable ticket
   never appeared when printing.
2. **Cursor cost:** `pointermove` ran `document.querySelector('dialog[open]')`
   plus parent checks on *every* move, a second `mouseover` handler ran
   `closest()` on every hover, the ring resized on hover, and a centre dot
   was drawn in addition to the ring.
3. **Marquee gap:** the track held only 2 short repeats (~700 px), far
   narrower than a desktop viewport, so the strip showed empty/lime space
   and a jump at the loop point.
4. **Hero sticker** sat at `left:-14px; top:46%`, overlapping the poster's
   title typography.
5. **Booking payload incomplete:** bookings stored no location, format,
   duration, or cover artwork, so My Tickets could not show them; and
   registration's `sanitizeBooking()` silently stripped any such fields
   on every read/write.
6. **My Tickets cards** lacked the workshop's visual identity, location,
   format, and duration; the detail dialog lacked time/location/mentor.
7. **Gallery covers mis-assigned:** a UI/UX piece used the portfolio
   cover, one used the photo cover, and the poster-day piece reused the
   social cover.
8. **Hero mini-card** overlapped the poster bottom on mobile.
9. Minor: instructors eyebrow read "IX / People"; the 404 page loaded no
   webfonts; no `afterprint` cleanup existed for print state.

## 2. Issues fixed

- Rewrote the print stylesheet and both print builders (see §8).
- Rewrote `js/cursor.js` (see §3).
- Rebuilt the marquee markup/CSS (see §5).
- Repositioned the sticker and hero mini-card (see §4).
- `createBooking()` now stores `duration`, `location`, `mode`,
  `coverClass`; `sanitizeBooking()` preserves them (with safe defaults
  for older bookings). My Tickets falls back to live workshop data for
  legacy bookings, so no fake/orphan tickets are invented.
- My Tickets cards now show the workshop poster strip, reference,
  status, date/time/duration, location, format, mentor, participant,
  ticket × quantity, and total; the detail dialog gained time,
  duration, location, format, and mentor rows.
- Gallery covers corrected (g4/g12 → `cover--uiux`, g11 → `cover--typography`).
- Mobile hero: poster, sticker, and "next session" card stack without overlap.
- Eyebrow typo fixed; 404 page now loads the same font stack.

## 3. Cursor performance changes (`js/cursor.js`, CSS)

- Single 32 px neon ring only — centre dot removed, hover-resize removed.
- One passive `pointermove` listener writes `transform` directly:
  no rAF, no easing/interpolation, no trailing, no animation loop,
  no `will-change` layer.
- No DOM queries on movement: re-homing into native `<dialog>` top layer
  now happens only on that dialog's `toggle` event (once per open/close).
- Native arrow always visible (`cursor` never set to `none` anywhere —
  verified in browser: computed `auto`).
- Ring is `position:fixed`, `pointer-events:none`, max z-index, and is
  moved inside open dialogs so it stays visible over modals.
- Hidden on `pointerleave`/`mouseleave`/`visibilitychange`/blur; disabled
  entirely on coarse pointers (touch test: no ring element created);
  hidden in print. Movement is instant, so reduced-motion needs no
  special casing beyond the globalCSS already present.
- Duplicate guard retained (one ring max per page).

Verified: pointer at (300,300) → ring transform centred at (284,284)
(wrapper offset = 32 px ring half), `pointer-events:none`, opacity 1.

## 4. Hero sticker changes

Moved from mid-left (over the title) to the poster's top-right edge
(`top:2px; right:14px; rotate(3deg)`), i.e. over the empty outlined
"MAKE" backdrop and the poster's blank top corner — clear of the kicker
(left) and the "Make explore create." title block (bottom). Measured in
browser: no overlap with `.poster-title` at 1440 px or 390 px; stays
inside the poster width; `white-space:nowrap` with a smaller mobile size.
The "next session" mini-card got reserved space below the poster on
desktop and stacks statically below it on mobile (measured 9 px clear).

## 5. Marquee changes

- Track is now two **identical groups of 8 repeats** each
  (measured group width 2732 px at 1440 px viewport — wider than
  the viewport, so the strip is never empty), `width:max-content`,
  `translateX(-50%)` loop over exactly one group ⇒ seamless, no jump.
- Strip is full viewport width, fixed 52 px height, content vertically
  centred (`align-items:center`, `line-height:1`), `overflow:hidden` on
  the strip so it cannot create horizontal page overflow.
- 44 s linear infinite animation (≈62 px/s at desktop widths).
- `prefers-reduced-motion`: animation disabled (static strip).

Verified: track 5464 px = 2 × 2732 px groups, halves textually identical,
strip width = viewport width, animation running.

## 6. Workshop & modal test results

- All 8 workshops present with unique ids, distinct cover classes/titles,
  correct category/level/date/time/mentor/price/capacity data cross-checked
  programmatically against `js/data.js` (8/8 distinct covers).
- Deep links tested in browser for 5 ids (design-foundations,
  brand-identity-lab, motion-graphics-kickstart, typography-playground,
  uiux-wireframing) plus all generated links use `?workshop=<id>`:
  dialog opens, title/cover match, reserve button points to
  `registration.html?workshop=<id>`, Escape closes.
- Schedule renders 8 timeline rows; all gallery items (12) and
  instructors (8) link to existing workshop ids; instructor↔workshop
  mentor mapping is 1:1 and complete both ways.

## 7. Registration test results

- Empty submit: 6 inline field errors shown, no booking created.
- Price consistency exercised end-to-end with *Color in Motion*
  (Rp 425.000 + Creative Pro Rp 75.000 = unit Rp 500.000, qty 4 →
  summary, confirmation dialog, stored booking, ticket card, detail
  dialog and printout all agree: **Rp 2.000.000**).
- Confirmation dialog, booking code (`PX-…`, generated unique against
  existing codes), LocalStorage persistence, duplicate-submit guards
  (`isSubmitting`/`isSaving` + disabled buttons, already in code and
  exercised), quantity clamping to seats-left/max-5 (existing logic,
  unchanged), and the "demo — no payment processed" wording verified.

## 8. My Tickets & print test results

- Ticket card shows PIXORA branding, poster strip, title, reference,
  Confirmed/Cancelled status chip, date/time/duration, location, format,
  mentor, participant, ticket type × quantity, total, View-details and
  Print buttons. Detail dialog adds email/WhatsApp/city/unit price/items.
- Print: clicking Print fills the print area and calls `window.print()`
  (stubbed in tests). With print media emulated, header/footer/dialogs/
  cursor are `display:none` and only the ticket block shows (height
  602 px). A real A4 PDF was generated with headless Chrome: exactly one
  page containing PIXORA header, status, workshop, schedule, reference,
  participant, location, mentor, ticket type, quantity, unit price,
  total, booked-at, and the demo/no-payment note — no blank pages, no
  clipped fields. Print state is added via `body.is-printing-ticket`
  (set by both print builders) and removed on `afterprint`.
- Both print paths were fixed: My Tickets (`#print-area`) and the
  registration success dialog (`#print-summary`).

## 9. Other page test results

- **Schedule:** 8 rows, month/category/availability filters present and
  wired to the same data; links open the correct workshop dialogs.
- **Gallery:** 12 items, 7 category chips; filter click reduced the grid
  (12 → 2 for Typography). No external images exist (CSS posters), so no
  broken-image risk; detail dialog links to the right workshop.
- **Instructors:** 8 cards, each linking to its workshop; profiles are
  labelled illustrative/demo in the data and page copy.
- **Wishlist:** toggling a workshop heart persisted exactly one id to
  `pixora.wishlist.v1` (deduped by the existing store), the Wishlist
  page rendered that workshop with working detail/reserve links.
- **Static audit:** no duplicate IDs on any page; no missing local
  asset/link targets; `node --check` passes for all 9 JS files;
  jQuery is loaded and used by `main.js` (nav/reveal/toast) as before;
  HTML5/CSS3/JS/jQuery stack unchanged, 8 connected pages retained.

## 10. Responsive test results

Automated overflow sweep (element-level, scrollWidth vs viewport) on
**all 7 content pages at 1440 / 1366 / 768 / 390 / 360 px: clean at every
width** — no horizontal overflow. Homepage screenshots at 1440 px and
390 px inspected: hero, sticker, buttons (full-width on mobile), and
stats render correctly; mobile nav toggle, stacked hero visual, and
single-column grids verified. Zero browser console errors across the
entire run.

## 11. Remaining issues requiring manual browser verification

- **Physical printer:** only browser print preview / generated PDF were
  tested (headless Chrome suggested one clean A4 page). Confirm on a real
  printer/driver if the evaluator prints physically.
- **Frozen-browser cursor feel:** by design a fully frozen browser cannot
  render any overlay smoothly; the ring now does the minimum possible
  work per pointer move (one style write) so it degrades with the page
  instead of adding load. Judge feel on a normally-loaded machine.
- **Very wide monitors (>2732 px):** each marquee group is ~2732 px wide;
  beyond ~2700 px viewport a loop-end gap could briefly appear. All
  target widths (≤1920 px) are covered with margin.
- **Screen-reader pass** and **Firefox/Safari print preview** were not
  exercised (Chrome headless only); semantics/markup were kept intact.

No changes were uploaded anywhere; the project remains local.
