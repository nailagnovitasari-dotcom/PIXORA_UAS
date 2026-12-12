# PRD — PIXORA (Dark Editorial Redesign)

| Item | Detail |
|---|---|
| Project | PIXORA — creative workshop & event platform (UAS Pemrograman Web 1, Event & Ticket Management case: graphic-design workshops) |
| Tagline | MAKE. EXPLORE. CREATE. |
| Visual direction | Dark editorial, bold Archivo headings, Instrument Serif italic accents, Inter body, neon lime `#D7FF35` on `#0B0B0D` / `#151518` / `#19191D`, borders `#303036`, text `#F4F3EE` / muted `#92929B`. The previous cream/coral/yellow/sage theme and Fraunces/DM Sans fonts were removed. |
| Stack | HTML5, CSS3, vanilla JavaScript, local jQuery 3.7.1 (FAQ accordion), LocalStorage. No backend/frameworks. |
| Language | English throughout the UI. |

## Goals

Present PIXORA as a distinctive creative-event platform (not a generic template): poster-first workshop discovery, a working schedule, sample-work gallery, instructor directory, wishlist, a complete demo registration → ticket flow — all fed by one workshop dataset.

## Pages & navigation

Consistent header/footer on every page: Home, Workshops, Schedule (`workshops.html#schedule`), Gallery, Instructors, My Tickets, Wishlist (count badge), plus a “Get tickets” CTA to Registration. Mobile drawer navigation with Escape/outside-click close.

## Functional requirements

1. **Workshops (`workshops.html`)** — editorial heading, search, category chips, level filter, price filter, sorting, numbered cards with a unique CSS poster per workshop (photo/brand/illustration/editorial/motion/typography/social/portfolio), category/level tags, date, duration, format, instructor, seats left with meter, price, detail + wishlist actions. Detail modal and `?workshop=<id>` deep links; Reserve passes the id to registration.
2. **Schedule** — same data grouped by month; filters for month, category and availability; each row links to the detail modal.
3. **Gallery (`gallery.html`)** — 12 CSS-poster sample works across Branding, Typography, Poster Design, UI/UX, Illustration, Editorial Design; category filtering; detail dialog; everything labelled “Sample work”.
4. **Instructors (`instructors.html`)** — 8 illustrative profiles (name, specialisation, bio, skills) with links to workshops taught, derived from each workshop’s mentor.
5. **Registration (`registration.html`)** — workshop/ticket/quantity selection from the shared data, participant validation, live price calculation (base + ticket offset) × quantity capped by remaining seats, confirmation dialog, booking reference generation, LocalStorage persistence. Deep link `?workshop=<id>` preselects the workshop.
6. **My Tickets (`tickets.html` + history section on registration)** — reference, workshop, participant, ticket type, quantity, total, booking date, status; filters (All/Confirmed/Cancelled), booking-details dialog, Print ticket, cancel booking, clear-all. Storage key `pixora.bookings.v1`.
7. **Wishlist (`wishlist.html`)** — add/remove from catalog cards and modal, no duplicates, empty state, `pixora.wishlist.v1`, nav badge count.
8. **Pointer ring** — lime ring around the always-visible system arrow, instant `pointermove` positioning (no rAF/easing), `pointer-events:none`, re-homed into open native dialogs so it remains visible in modals; disabled on touch. No admin area: PIXORA is visitor-focused.
9. **Home extras retained** — featured workshops, Creative Finder, showcase, journal modal, FAQ (jQuery), countdown, toasts, scroll reveal, reduced-motion support.

## Responsive & accessibility

Tested at 1440, 1366, 768, 390 and 360 px: no horizontal overflow, drawer nav, stacking cards/forms, full-width mobile buttons, dialogs fit small screens. Skip link, visible focus, aria labels/pressed/expanded states, labelled form controls with inline errors.

## Acceptance criteria

Search/filters/sorting change results instantly; modal, deep links, schedule filters, gallery filters/dialog, instructor links, wishlist persistence, registration validation + price math, ticket persistence/print, all work against the single dataset; zero console errors; no dead navigation links. See `docs/TEST_REPORT.md` for the executed test record.
