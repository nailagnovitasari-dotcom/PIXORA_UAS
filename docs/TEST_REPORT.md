# PIXORA — Test Report (Dark Editorial Redesign)

Date: 11 December 2026 · Method: `node --check` on all JS + headless Chrome (puppeteer-core) against a local static server, plus static link/id audits.

## Static checks — PASS

- All 9 HTML pages: no duplicate ids, every local `href`/`src` target exists, no leftover cream theme colour or Fraunces/DM Sans references in markup.
- `js/data.js` loads in a VM: 8 workshops (ids `design-foundations` … `uiux-wireframing`), 12 gallery items across the 6 required categories each linking to a valid workshop, 8 instructor profiles, valid categories/covers on every workshop.

## Browser checks (headless Chrome)

| Check | Result |
|---|---|
| Rendered counts — home featured 3, catalog 8, gallery 12, instructors 8, admin rows 8 | PASS |
| Deep link `workshops.html?workshop=brand-identity-lab` opens detail dialog | PASS |
| Catalog search “brand” → 2 results; price filter “Under Rp 300K” → 3 results; reset restores 8 | PASS |
| Schedule category filter “Branding” → only Brand From Scratch session | PASS |
| Wishlist toggle writes `["design-foundations"]` to LocalStorage; wishlist page shows 1 card | PASS |
| Registration deep link preselects `typography-playground`; valid submit → confirmation dialog → booking `PX-…` saved (1 booking) | PASS |
| My Tickets page shows the saved ticket with participant, ticket × qty and total | PASS |
| Admin stats reflect data (8 workshops, 1 booking, 2 confirmed tickets after the test booking) | PASS |
| Admin add workshop → 9 rows and 9 public catalog cards; edit renames a workshop everywhere; reset restores 8 and keeps bookings | PASS |
| Gallery “Typography” filter → 2 cards; card click opens detail dialog | PASS |
| Console / page errors across all flows | none |
| Horizontal overflow at 1440 / 1366 / 768 / 390 / 360 px on all 8 main pages (`scrollWidth` == viewport) | PASS |

## Bugs found & fixed during testing

1. Mobile hero buttons used `flex:1`, squeezing text outside the buttons → stacked full-width buttons under 680 px.
2. Catalog/schedule toolbars could overflow small screens → toolbar fields now stack full-width on mobile.
3. Home hero poster sticker overlapped the third poster line → sticker moved to mid-poster.
4. Admin “Reset to default catalog” kept showing admin-added workshops in the same session (fallback read the already-overridden `WORKSHOPS`) → fallback now clones `defaultWorkshops`.

## Notes

- Registration validation, cancellation and print were exercised through the existing registration.js flows (unchanged logic); Print uses `@media print` rules verified in CSS.
- Booking/payment remains a LocalStorage demo: no payment, email or server round-trip occurs anywhere.

## Final polish pass (poster fixes, custom cursor, admin removal)

- Admin removed: `admin.html` and `js/admin.js` deleted; Admin links stripped from header/footer navigation on every page; admin CSS and the `pixora.admin.workshops.v1` override in `data.js` removed. Public catalog, bookings, wishlist and registration verified unaffected.
- Poster audit (all 8 workshops + gallery/modal/finder covers): every decoration now sits in a top-right art zone behind the text (z-index layering), rotated/diagonal elements that crossed titles were removed, and poster height is a consistent 232px. Verified visually in catalog, modal and gallery screenshots.
- Custom cursor: dot + ring present and visible after mouse-move with `pointer-events: none`; ring gains hover state over nav links; absent entirely under touch emulation.
- Re-ran the full puppeteer suite at 1440/1366/768/390/360px: no overflow on any page, no console errors; search (8→2), level filter (4 beginners), price filter (1 over Rp 400K), price sorting, wishlist persistence, schedule month filter (4 Feb sessions), deep-link modal, registration → confirmation → ticket in My Tickets all PASS.

## Cursor fix & final audit pass

- Cause of lag: the ring used a requestAnimationFrame loop with 0.18 lerp interpolation, trailing the pointer; `cursor: none` also hid the native arrow, and z-index 9999 sat under native dialog top layers so the ring vanished over modals.
- Fix: position set directly in the `pointermove` handler (no rAF/easing), native cursor never hidden (computed `cursor: auto` on body), single ring+dot pair at z-index 2147483647 with `pointer-events: none`, re-homed into open `<dialog>` elements on toggle and back to body on close. Verified: transform exactly `translate(700px,450px)` 60ms after a move; inside dialog when open; back on body after Escape; absent under touch emulation.
- Poster bounding-box audit for all 8 workshops: shape vs kicker/title/meta/note boxes — all clear after making `.cover-title` `width: fit-content` (the stretched flex box of "Aa" falsely touched the circle).
- All 8 workshop modals checked against data (title, cover class, seats, price, mentor element, reserve href) and Escape-close; registration validation (6 inline errors on empty submit), price math (Rp 425.000 × 3 = Rp 1.275.000), confirmation, booking persistence, ticket print-area fill, and cancel-to-history all PASS; no console errors; no overflow at 1440/1366/768/390/360px.
