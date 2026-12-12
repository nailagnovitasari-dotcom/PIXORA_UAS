# PIXORA — MAKE. EXPLORE. CREATE.

A dark editorial creative workshop and event platform for graphic-design enthusiasts. Built as a static UAS Web Programming 1 project: HTML5, CSS3, vanilla JavaScript, local jQuery 3.7.1, and LocalStorage. No backend, database, or real payment is involved — bookings are a front-end simulation stored in the browser.

## Design direction

- Backgrounds: `#0B0B0D` / `#151518`, cards `#19191D`, neon lime `#D7FF35`, text `#F4F3EE`, muted `#92929B`, borders `#303036`
- Typography: Archivo (bold headings), Instrument Serif italic (expressive words), Inter (body)
- Poster-first workshop cards: each workshop has a distinct CSS poster (photo, brand, illustration, editorial, motion, typography, social, portfolio) matched to its topic
- Tagline: **MAKE. EXPLORE. CREATE.**

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Home: hero, featured workshops, Creative Finder, showcase, journal, FAQ (jQuery accordion) |
| `workshops.html` | Workshop catalog (search, category/level/price filters, sorting, wishlist, detail modal, deep links) + filterable Schedule |
| `registration.html` | Registration form with ticket selection, quantity, validation, price summary, confirmation, and My Tickets history |
| `gallery.html` | Sample-work gallery (Branding, Typography, Poster Design, UI/UX, Illustration, Editorial Design) with category filters and detail dialog |
| `instructors.html` | Illustrative instructor directory with skills and workshops taught |
| `tickets.html` | My Tickets — bookings from LocalStorage with details dialog and Print ticket |
| `wishlist.html` | Saved workshops from LocalStorage with empty state |
| `404.html` | Not-found page |

Navigation (all pages): Home · Workshops · Schedule (`workshops.html#schedule`) · Gallery · Instructors · My Tickets · Wishlist (with saved count) · Get tickets (`registration.html`).

## Features

1. **Catalog** — live search, category chips, level filter, price filter (All / Under Rp 300K / Rp 300K–400K / Over Rp 400K), sorting (soonest, price ↑↓, most loved), result count, reset, empty state.
2. **Workshop detail modal + deep links** — `workshops.html?workshop=<id>` opens the same workshop; modal shows facts, learning points, outcome, agenda, tools, instructor, Add to Calendar (.ics), Share, wishlist, and Reserve (`registration.html?workshop=<id>`).
3. **Schedule** — rendered from the same workshop data, grouped by month, filterable by month / category / availability (Available, Almost full, Sold out).
4. **Registration** — participant validation (name, email, Indonesian WhatsApp `08…`, city, experience, notes ≤200 chars, terms), ticket types (Starter / Creative Pro / Studio Pass = base price + offset), quantity 1–5 capped by remaining seats, live price summary, confirmation dialog, booking code (`PX-…`) saved to LocalStorage.
5. **My Tickets** — booking reference, workshop, participant, ticket, quantity, total, booking date and status; view details, print ticket, cancel/change via the registration history.
6. **Wishlist** — heart any workshop; saved in LocalStorage (`pixora.wishlist.v1`), no duplicates, dedicated wishlist page with empty state.
7. **Gallery & Instructors** — 12 labelled sample works and 8 labelled illustrative instructor profiles derived from the workshop mentors.
8. **Pointer ring** — a neon-lime ring + dot sits around the normal system arrow (the native cursor is never hidden). It is positioned directly from `pointermove` with no animation frame, interpolation or easing, uses `pointer-events: none` at maximum z-index, moves inside native `<dialog>` top layers so it stays visible over modals, and is disabled on touch/coarse pointers (`js/cursor.js`).
9. **Extras kept from the original project** — Creative Finder matching, journal articles, FAQ jQuery accordion, toast notifications, scroll reveal, countdown to next session, print summary.

## Data & storage keys

- `js/data.js` is the single source: categories, levels, tickets, 8 workshops, gallery items, instructor profiles, `createBooking()`.
- `pixora.bookings.v1` — demo bookings · `pixora.wishlist.v1` — wishlist ids.

## Run it

Open the folder in XAMPP (`http://localhost/PIXORA_UAS/`) or open `index.html` directly — everything is local (jQuery is vendored, fonts load from Google Fonts with system fallbacks).

## Test

Syntax: `node --check` on every `js/*.js`. Browser-tested with headless Chrome (puppeteer-core) at 1440 / 1366 / 768 / 390 / 360 px: no horizontal overflow, no console errors; search, price/schedule filters, wishlist, registration → ticket, gallery dialog and deep links all verified. Details in `docs/TEST_REPORT.md`.

## Structure

```
PIXORA_UAS/
├─ index.html  workshops.html  registration.html
├─ gallery.html  instructors.html  tickets.html  wishlist.html  404.html
├─ css/style.css
├─ js/data.js  main.js  workshops.js  registration.js
│  gallery.js  instructors.js  tickets.js  wishlist.js  cursor.js
│  vendor/jquery-3.7.1.min.js
├─ assets/icons/favicon.svg
└─ docs/PRD.md  TEST_REPORT.md
```

All names, instructors, stories, prices and artwork are fictional demo content. No payment or personal data leaves the browser.
