# PIXORA — Workshop Artwork Upgrade (12 Dec 2026)

## Assets

No usable images existed: `assets/images/` held only `.gitkeep`, while
`js/data.js` already referenced eight missing JPGs. Eight bespoke local
SVG poster artworks were created into those exact slots (paths updated
`.jpg` → `.svg`), 800×600 viewBox, ~2–2.7 KB each (19.8 KB total),
consistent across card/modal because the same file is referenced by
workshop id everywhere. No external URLs; nothing can 404 at publish time.
The existing favicon was reused unchanged.

| Workshop id | File | Artwork concept |
|---|---|---|
| design-foundations (Beyond the Frame) | `workshop-design-foundations.svg` | Surreal photo collage: arched window photo, floating rotated frames, crop marks |
| brand-identity-lab (Brand From Scratch) | `workshop-brand-identity-lab.svg` | Logo ring mark + variants, packaging box mockup, palette swatches |
| digital-illustration (Vector Playground) | `workshop-digital-illustration.svg` | Geometric character with shape sheet (circle/square/triangle) |
| editorial-layout (Layout Lab) | `workshop-editorial-layout.svg` | Two-page magazine spread, headline/column grid, lime image block |
| motion-graphics-kickstart (Color in Motion) | `workshop-motion-graphics-kickstart.svg` | Film frame strip, growing-disc frames, motion trail, timeline bar |
| typography-playground (Typography Playground) | `workshop-typography-playground.svg` | Oversized Aa with guides, specimen letters, alphabet rows |
| social-media-sprint (Scroll-Stopping Visuals) | `workshop-social-media-sprint.svg` | Three fanned phone mockups with feed/story/card designs |
| uiux-wireframing (The Creative Portfolio) | `workshop-uiux-wireframing.svg` | Case-study board: project tiles, chart, sticky note |

Note on the requested mapping: items 6–8 in the brief were names for
concepts; they were mapped to the actual workshops with those topics
(Typography Playground, Scroll-Stopping Visuals/social, Creative
Portfolio), including a colour-theory accent in the motion/social art.

## Implementation

- `<img class="cover-art">` with `object-fit: cover`, added to catalog
  cards (`workshops.js`), homepage featured + finder (`main.js`),
  wishlist cards (`wishlist.js`), ticket poster strips (`tickets.js`),
  and the detail modal (`#detail-cover-art`, set in `fillDetail`).
- Hybrid poster: artwork fills the poster area; existing kicker/title/
  meta typography stays in dedicated zones over a CSS scrim gradient
  (strengthened so labels stay readable on busy artwork) plus text-shadow.
- Modal sidebar is tall/narrow, so the landscape artwork is shown in
  full (bleeding to sidebar edges, 4:3) with the title block beneath it,
  rather than centre-cropping the subject away.
- Hover: subtle 1.05× image zoom on cards (disabled under
  `prefers-reduced-motion`).
- Loading: `loading="lazy"`, `decoding="async"`, explicit 800×600
  dimensions (no layout shift), SVG scales crisply at any size.
- Alt text: descriptive per workshop (title + tagline) on cards/modal/
  wishlist/tickets; empty alt only on the decorative finder thumbnail
  whose title sits beside it. Overlay duplicate text spans are
  `aria-hidden` so screen readers use the artwork alt + card title once.
- Fallback: if an image errors, JS removes it (and the scrim) and the
  prior CSS `coverClass` poster — background, shape, typography —
  remains. Verified by aborting one SVG request in-browser.

## Verification (headless Chrome, 13/13 checks)

- 8/8 catalog cards: correct distinct SVG per workshop id, all loaded
  (`naturalWidth=200`, intrinsic SVG), meaningful alt, `object-fit: cover`.
- All 8 detail modals: poster `src` matches the card artwork for that id,
  title/alt correct; modal layout measured (340×255 artwork, title below).
- Homepage featured (3) and wishlist cards show the same artwork.
- Hover zoom transform transitions to `scale(1.05)`.
- Broken-image fallback test passes (CSS poster + shape + title intact).
- No horizontal overflow and all 8 images loading at 768/390/360 px;
  screenshots inspected at 1440 px and 390 px; zero console errors.
- Re-audit: no duplicate ids, no missing local references.

Minor note: on the Typography card the small date meta line sits over the
busy specimen row of its own artwork (dimmed by the scrim); the date is
also shown in the card body, so no information is lost.
