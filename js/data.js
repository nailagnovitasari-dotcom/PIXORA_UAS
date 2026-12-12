/* =========================================================
   PIXORA — js/data.js
   ---------------------------------------------------------
   Tahap 4–10: data master workshop, kategori, tiket, dan
   struktur booking. File ini tetap hanya berisi data.

   Render katalog, modal detail, timeline, pencarian, filter,
   sorting, form, ringkasan, dan riwayat berada di script
   halamannya masing-masing.
   ========================================================= */

/* ---------------------------------------------------------
   1. Kategori dan level
   --------------------------------------------------------- */
const CATEGORIES = [
  { id: 'foundations', label: 'Foundations' },
  { id: 'branding', label: 'Branding' },
  { id: 'illustration', label: 'Illustration' },
  { id: 'digital', label: 'Digital Design' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'motion', label: 'Motion' }
];

const LEVELS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' }
];

/* ---------------------------------------------------------
   2. Tiket
   Harga tiket dihitung dari harga dasar workshop + priceOffset.
   --------------------------------------------------------- */
const TICKETS = [
  {
    id: 'starter',
    name: 'Starter Pass',
    priceOffset: 0,
    tagline: 'For the curious first-timer',
    perks: ['Full workshop access', 'Digital handout', 'E-certificate']
  },
  {
    id: 'pro',
    name: 'Creative Pro',
    priceOffset: 75000,
    tagline: 'For makers who want more',
    perks: ['Everything in Starter', '30-day recording access', 'Asset pack', 'Group feedback']
  },
  {
    id: 'studio',
    name: 'Studio Pass',
    priceOffset: 175000,
    tagline: 'For the deep divers',
    perks: ['Everything in Creative Pro', '1:1 mentor review (30 min)', 'Printed kit', 'Priority seat']
  }
];

/* ---------------------------------------------------------
   3. Nilai bersama untuk seluruh workshop
   --------------------------------------------------------- */
const WORKSHOP_DEFAULTS = {
  time: '09:00–15:00',
  duration: '6 hours',
  location: 'PIXORA Studio, Yogyakarta',
  mode: 'On-site'
};

/* Agenda memakai kerangka waktu yang sama; hanya judul sesi
   yang berbeda di tiap workshop agar data tidak berulang. */
function buildAgenda(sessionOne, sessionTwo) {
  return [
    { time: '09:00', title: 'Doors open & kit pickup' },
    { time: '09:30', title: 'Session 01 — ' + sessionOne },
    { time: '11:15', title: 'Session 02 — ' + sessionTwo },
    { time: '13:00', title: 'Lunch & studio walkthrough' },
    { time: '14:00', title: 'Studio practice + feedback' },
    { time: '15:30', title: 'Showcase & wrap-up' }
  ];
}

/* ---------------------------------------------------------
   4. Workshop
   --------------------------------------------------------- */
const DEFAULT_WORKSHOPS_RAW = [
  {
    id: 'design-foundations',
    lab: 1,
    title: 'Beyond the Frame',
    tagline: 'Turn ordinary photos into images with a point of view.',
    category: 'digital',
    level: 'Beginner',
    date: '2027-01-16',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Alya Prameswari',
      role: 'Art Director',
      initials: 'AP',
      teaches: 'image composition and visual storytelling'
    },
    price: 250000,
    capacity: 18,
    seatsTaken: 6,
    rating: 4.9,
    reviews: 42,
    featured: true,
    tags: ['photo manipulation', 'photoshop', 'montage', 'visual storytelling', 'beginner'],
    description:
      "Beyond the Frame treats a photograph as raw material, not a finished answer. You will crop, layer, and recombine supplied images until the picture says one clear thing — then remove everything that distracts from it.\n\n" +
      'Expect hands-on editing from the first hour: masking, light and color adjustments, and small studies in scale and contrast. You will finish with a poster-sized image composition and a short critique on what changed and why.',
    learn: [
      'Read an image for subject, light, and tension.',
      'Cut and layer images with masks and blend modes.',
      'Direct attention through crop, color, and contrast.',
      'Finish a poster-sized photo composition.'
    ],
    outcome: 'A finished photo-manipulation poster, exported and ready to share or print.',
    skills: ['Image reading', 'Masking', 'Layered composition', 'Color grading'],
    audience: 'Beginners and photographers who want to move beyond filters and start directing images.',
    example: {
      title: 'City Remix Poster',
      description: 'A layered photo poster where scale and light turn a street scene into a quiet argument.',
      coverClass: 'cover--photo',
      coverTitle: 'City<br><em>remix.</em>'
    },
    agenda: buildAgenda('Reading an image closely', 'Cut, layer, recompose'),
    tools: ['Adobe Photoshop', 'Figma'],
    cover: 'assets/images/workshop-design-foundations.svg',
    coverClass: 'cover--photo',
    coverTitle: 'Beyond<br>the<br><em>frame.</em>',
    coverNote: ''
  },
  {
    id: 'brand-identity-lab',
    lab: 2,
    title: 'Brand From Scratch',
    tagline: 'From blank page to a brand with a point of view.',
    category: 'branding',
    level: 'Intermediate',
    date: '2027-01-23',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Bima Santosa',
      role: 'Brand Designer',
      initials: 'BS',
      teaches: 'brand positioning, marks, and visual identity'
    },
    price: 375000,
    capacity: 16,
    seatsTaken: 4,
    rating: 4.8,
    reviews: 36,
    featured: true,
    tags: ['logo design', 'branding', 'identity', 'brand strategy', 'moodboard'],
    description:
      "Brand From Scratch starts where most logos should: with the audience, the offer, and the one sentence a brand needs to earn. From there you will sketch mark directions, test type and color, and turn early favorites into a small system another designer could actually use.\n\n" +
      'You will work on a fictional studio brief, compare several routes before committing, and present a compact identity for direct feedback. Expect decisions, revisions, and a kit that is clearer because it was argued over in the room.',
    learn: [
      'Define a brand position in one sentence.',
      'Sketch and compare several mark directions.',
      'Build a working type and color system.',
      'Present a mini brand kit with usage notes.'
    ],
    outcome: 'A mini brand kit: logo direction, type, color, and simple usage rules.',
    skills: ['Positioning', 'Logo sketching', 'Typography systems', 'Brand guidelines'],
    audience: 'Freelancers and founders preparing a first identity for a real or fictional studio.',
    example: {
      title: 'Northwind Mini Kit',
      description: 'A logo direction, type pairing, and color rules for a fictional neighbourhood studio.',
      coverClass: 'cover--brand',
      coverTitle: 'North<br><em>wind.</em>'
    },
    agenda: buildAgenda('Finding the brand’s point of view', 'Marks, type, and a working system'),
    tools: ['Figma', 'Adobe Illustrator'],
    cover: 'assets/images/workshop-brand-identity-lab.svg',
    coverClass: 'cover--brand',
    coverTitle: 'Brand<br>from<br><em>scratch.</em>',
    coverNote: ''
  },
  {
    id: 'digital-illustration',
    lab: 3,
    title: 'Vector Playground',
    tagline: 'Bold shapes. Clean edges. Characters with attitude.',
    category: 'illustration',
    level: 'Beginner',
    date: '2027-01-30',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Nadia Kusuma',
      role: 'Illustrator',
      initials: 'NK',
      teaches: 'shape-led vector illustration and character design'
    },
    price: 300000,
    capacity: 18,
    seatsTaken: 8,
    rating: 4.8,
    reviews: 31,
    featured: false,
    tags: ['vector', 'illustration', 'character', 'shapes', 'beginner'],
    description:
      "Vector Playground is about drawing with decisions you can edit. You will reduce a character or object to bold shapes, build clean paths around them, then use repeats, crops, and a limited palette to make the image feel deliberate rather than decorative.\n\n" +
      'The day starts with fast shape studies before anyone touches detail. By the afternoon you will have a finished poster or spot illustration, plus notes on where your shapes are working hardest.',
    learn: [
      'Simplify a subject into readable shapes.',
      'Build clean paths and reusable forms.',
      'Use repetition and crop for rhythm.',
      'Finish a flat-color vector illustration.'
    ],
    outcome: 'A bold vector poster or spot illustration built from reusable shapes.',
    skills: ['Shape simplification', 'Path drawing', 'Flat color', 'Repeat and crop'],
    audience: 'Illustration beginners who prefer bold shapes and clean edges to fine hand detail.',
    example: {
      title: 'Shape Character Sheet',
      description: 'A flat vector character built from circles, crops, and a three-colour palette.',
      coverClass: 'cover--illustration',
      coverTitle: 'Shape<br><em>sheet.</em>'
    },
    agenda: buildAgenda('Shapes first, details later', 'Paths, repeats, and flat color'),
    tools: ['Adobe Illustrator', 'Figma'],
    cover: 'assets/images/workshop-digital-illustration.svg',
    coverClass: 'cover--illustration',
    coverTitle: 'Shapes<br>that<br><em>stick.</em>',
    coverNote: ''
  },
  {
    id: 'editorial-layout',
    lab: 4,
    title: 'Layout Lab',
    tagline: 'Editorial grids for stories that flow.',
    category: 'editorial',
    level: 'Intermediate',
    date: '2027-02-06',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Raka Wijaya',
      role: 'Editorial Designer',
      initials: 'RW',
      teaches: 'grids, type hierarchy, and print layout'
    },
    price: 325000,
    capacity: 16,
    seatsTaken: 5,
    rating: 4.7,
    reviews: 28,
    featured: false,
    tags: ['layout', 'print', 'editorial', 'indesign'],
    description:
      "Make pages people want to touch. This lab is about the quiet craft of editorial design: grids, margins, type scales, image crops, and the rhythm that carries a reader from one spread to the next.\n\n" +
      'You will design a short feature spread from a real brief, then refine it through print proofs and group critique. We will also cover file setup, export choices, and how to keep a layout flexible when the content changes.',
    learn: [
      'Set up a flexible editorial grid.',
      'Build a readable type hierarchy.',
      'Crop and place images with purpose.',
      'Prepare a spread for both print and screen.'
    ],
    outcome: 'A two-page editorial spread, prepared for print and screen.',
    skills: ['Editorial grids', 'Type hierarchy', 'Image cropping', 'Print preparation'],
    audience: 'Designers ready to handle real multi-page layouts and printed folios.',
    example: {
      title: 'Sunday Feature Spread',
      description: 'A two-page magazine story with a flexible grid and deliberate image crops.',
      coverClass: 'cover--editorial',
      coverTitle: 'Sunday<br><em>feature.</em>'
    },
    agenda: buildAgenda('Grids with room to break them', 'Type, image, and reading rhythm'),
    tools: ['Adobe InDesign', 'Figma'],
    cover: 'assets/images/workshop-editorial-layout.svg',
    coverClass: 'cover--editorial',
    coverTitle: 'Layout<br>Lab<br><em>stories.</em>',
    coverNote: ''
  },
  {
    id: 'motion-graphics-kickstart',
    lab: 5,
    title: 'Color in Motion',
    tagline: 'Color theory you can set to a rhythm.',
    category: 'motion',
    level: 'Intermediate',
    date: '2027-02-13',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Sena Aditya',
      role: 'Motion Designer',
      initials: 'SA',
      teaches: 'color scripting, timing, and animated composition'
    },
    price: 425000,
    capacity: 14,
    seatsTaken: 9,
    rating: 4.9,
    reviews: 24,
    featured: false,
    tags: ['color theory', 'motion', 'animation', 'composition'],
    description:
      "Color in Motion treats palette as a moving part of the story, not a swatch added at the end. You will build color scripts from reference and mood, then animate transitions so hue, contrast, and rhythm guide the viewer from frame to frame.\n\n" +
      'Starting with simple shapes and type, you will storyboard a short sequence, test how colors collide or calm down, and polish a compact loop. The software matters less than the decisions: what changes, when it changes, and why the eye should follow.',
    learn: [
      'Build a palette from mood and reference.',
      'Use contrast to direct attention over time.',
      'Animate color transitions with clear timing.',
      'Export a short, social-ready color loop.'
    ],
    outcome: 'A short animated loop where color and timing carry the story.',
    skills: ['Color scripting', 'Contrast in motion', 'Timing and easing', 'Loop design'],
    audience: 'Static designers who want motion without chaotic effects.',
    example: {
      title: 'Palette in Motion',
      description: 'A six-second loop where a palette shifts from dawn to neon through simple shapes.',
      coverClass: 'cover--motion',
      coverTitle: 'Palette<br>in<br><em>motion.</em>'
    },
    agenda: buildAgenda('Palettes that move', 'Timing color changes and transitions'),
    tools: ['Adobe After Effects', 'Figma'],
    cover: 'assets/images/workshop-motion-graphics-kickstart.svg',
    coverClass: 'cover--motion',
    coverTitle: 'Color<br>in<br><em>motion.</em>',
    coverNote: ''
  },
  {
    id: 'typography-playground',
    lab: 6,
    title: 'Typography Playground',
    tagline: 'Letters are shapes. Bend the rules with intention.',
    category: 'foundations',
    level: 'Beginner',
    date: '2027-02-20',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Maya Larasati',
      role: 'Type Designer',
      initials: 'ML',
      teaches: 'type pairing, spacing, and expressive lettering'
    },
    price: 275000,
    capacity: 18,
    seatsTaken: 10,
    rating: 4.8,
    reviews: 33,
    featured: true,
    tags: ['typography', 'lettering', 'type', 'beginner'],
    description:
      "Letters are shapes. This playful lab asks you to look at type as material: counterforms, spacing, contrast, and the personality hidden inside a single word.\n\n" +
      'You will experiment with scale, pairing, and custom lettering before applying your discoveries to a small poster. We will end with a friendly critique and a set of rules you can actually use in future projects.',
    learn: [
      'See type as shape, texture, and voice.',
      'Pair typefaces with a clear reason.',
      'Use spacing and scale for hierarchy.',
      'Build a small, type-led poster.'
    ],
    outcome: 'A type-led poster with custom lettering experiments and pairing notes.',
    skills: ['Type pairing', 'Spacing and scale', 'Custom lettering', 'Poster hierarchy'],
    audience: 'Beginners curious about expressive type; no drawing experience needed.',
    example: {
      title: 'Loud Letters Poster',
      description: 'Custom lettering stretched, paired, and set as a single-message poster.',
      coverClass: 'cover--typography',
      coverTitle: 'Aa',
      coverNote: 'Type as voice.'
    },
    agenda: buildAgenda('Type as material', 'Stretch, pair, and set it loud'),
    tools: ['Figma', 'Paper & pencil'],
    cover: 'assets/images/workshop-typography-playground.svg',
    coverClass: 'cover--typography',
    coverTitle: 'Aa',
    coverNote: 'Letters are shapes.'
  },
  {
    id: 'social-media-sprint',
    lab: 7,
    title: 'Scroll-Stopping Visuals',
    tagline: 'Campaigns built for the first second.',
    category: 'digital',
    level: 'Beginner',
    date: '2027-02-27',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Kirana Dewi',
      role: 'Social Designer',
      initials: 'KD',
      teaches: 'visual hooks, templates, and campaign systems'
    },
    price: 225000,
    capacity: 20,
    seatsTaken: 7,
    rating: 4.7,
    reviews: 45,
    featured: false,
    tags: ['social media', 'campaign', 'templates', 'beginner'],
    description:
      "Design for the scroll without losing the brand. In one day, we will turn a brief into a small campaign: a clear visual hook, a flexible template, and a set of posts that feel related rather than repeated.\n\n" +
      'You will work fast, edit faster, and learn how to keep type legible on a phone. We will cover composition for feeds, stories, and carousels, then finish with a short presentation and feedback round.',
    learn: [
      'Find a visual hook that stops the scroll.',
      'Build a reusable post template.',
      'Adapt one idea across several formats.',
      'Keep type readable on small screens.'
    ],
    outcome: 'A mini campaign set: one visual hook, a reusable template, and three formats.',
    skills: ['Visual hooks', 'Template systems', 'Format adaptation', 'Mobile readability'],
    audience: 'Small-brand makers who need a coherent campaign set, fast.',
    example: {
      title: 'Morning Launch Set',
      description: 'One visual hook adapted into feed, story, and carousel formats.',
      coverClass: 'cover--social',
      coverTitle: 'Stop<br>the<br><em>scroll.</em>'
    },
    agenda: buildAgenda('Hooks before decoration', 'One campaign, many formats'),
    tools: ['Figma', 'Canva'],
    cover: 'assets/images/workshop-social-media-sprint.svg',
    coverClass: 'cover--social',
    coverTitle: 'Stop<br>the<br><em>scroll.</em>',
    coverNote: ''
  },
  {
    id: 'uiux-wireframing',
    lab: 8,
    title: 'The Creative Portfolio',
    tagline: 'Show the work. Explain the thinking.',
    category: 'foundations',
    level: 'Intermediate',
    date: '2027-03-06',
    ...WORKSHOP_DEFAULTS,
    mentor: {
      name: 'Fajar Nugroho',
      role: 'Product Designer',
      initials: 'FN',
      teaches: 'portfolio sequencing, case studies, and presentation'
    },
    price: 350000,
    capacity: 16,
    seatsTaken: 12,
    rating: 4.9,
    reviews: 38,
    featured: false,
    tags: ['portfolio', 'case study', 'presentation', 'sequencing'],
    description:
      "The Creative Portfolio is for the work sitting in folders, drives, and half-finished posts. You will edit it down to a coherent sequence, turn one project into a clear case study, and learn how to talk about decisions without listing every tool you touched.\n\n" +
      'Bring three to five projects — polished, rough, or rescued. We will cut, order, and caption them together, then finish with short presentations and feedback on what a viewer understands in the first minute.',
    learn: [
      'Edit a pile of work into a focused selection.',
      'Structure one project as a readable case study.',
      'Write captions that explain choices, not features.',
      'Present your work in under three minutes.'
    ],
    outcome: 'A sequenced portfolio section with one polished, presentable case study.',
    skills: ['Editing and sequencing', 'Case-study writing', 'Presentation', 'Feedback response'],
    audience: 'Designers with existing projects who need a clearer, more presentable portfolio.',
    example: {
      title: 'One Story, Three Screens',
      description: 'A sequenced case study showing research, rough drafts, and final presentation.',
      coverClass: 'cover--portfolio',
      coverTitle: 'Show<br>the<br><em>story.</em>'
    },
    agenda: buildAgenda('Editing the work down', 'Stories, sequences, and presentation'),
    tools: ['Figma', 'FigJam'],
    cover: 'assets/images/workshop-uiux-wireframing.svg',
    coverClass: 'cover--portfolio',
    coverTitle: 'Show<br>the<br><em>work.</em>',
    coverNote: ''
  }
];

/* Public workshop data: a cloned copy of the defaults above. */
function cloneWorkshopData(value) {
  return JSON.parse(JSON.stringify(value));
}
let WORKSHOPS = cloneWorkshopData(DEFAULT_WORKSHOPS_RAW);

/* ---------------------------------------------------------
   5. Struktur booking dan penyimpanan
   --------------------------------------------------------- */
const STORAGE_KEYS = {
  bookings: 'pixora.bookings.v1',
  wishlist: 'pixora.wishlist.v1',
  prefs: 'pixora.prefs.v1'
};

/* Gallery — illustrative sample work (CSS posters, no external images) */
const GALLERY_CATEGORIES = [
  { id: 'branding', label: 'Branding' },
  { id: 'typography', label: 'Typography' },
  { id: 'poster', label: 'Poster Design' },
  { id: 'uiux', label: 'UI/UX' },
  { id: 'illustration', label: 'Illustration' },
  { id: 'editorial', label: 'Editorial Design' }
];
const GALLERY_ITEMS = [
  { id: 'g1', title: 'Northwind Identity', category: 'branding', workshopId: 'brand-identity-lab', coverClass: 'cover--brand', coverTitle: 'North<br><em>wind.</em>', description: 'Sample brand mark and colour rules for a fictional neighbourhood studio.', meta: 'Logo system · 2027' },
  { id: 'g2', title: 'Loud Letters', category: 'typography', workshopId: 'typography-playground', coverClass: 'cover--typography', coverTitle: 'Aa', description: 'Sample type-led poster testing scale, spacing and custom lettering.', meta: 'Lettering study · 2027' },
  { id: 'g3', title: 'City Remix', category: 'poster', workshopId: 'design-foundations', coverClass: 'cover--photo', coverTitle: 'City<br><em>remix.</em>', description: 'Sample photo-manipulation poster built from cropped, layered street photography.', meta: 'Photo poster · 2027' },
  { id: 'g4', title: 'Flow App Screens', category: 'uiux', workshopId: 'uiux-wireframing', coverClass: 'cover--uiux', coverTitle: 'Flow<br><em>app.</em>', description: 'Sample mobile screens showing a clear start screen, task list and detail view.', meta: 'UI concept · 2027' },
  { id: 'g5', title: 'Shape Character', category: 'illustration', workshopId: 'digital-illustration', coverClass: 'cover--illustration', coverTitle: 'Shape<br><em>sheet.</em>', description: 'Sample flat vector character made from circles, crops and a three-colour palette.', meta: 'Vector character · 2027' },
  { id: 'g6', title: 'Sunday Feature', category: 'editorial', workshopId: 'editorial-layout', coverClass: 'cover--editorial', coverTitle: 'Sunday<br><em>feature.</em>', description: 'Sample two-page magazine spread with a flexible grid and deliberate image crops.', meta: 'Editorial spread · 2027' },
  { id: 'g7', title: 'Palette in Motion', category: 'poster', workshopId: 'motion-graphics-kickstart', coverClass: 'cover--motion', coverTitle: 'Palette<br>in <em>motion.</em>', description: 'Sample poster for an animated loop where colour shifts from dawn to neon.', meta: 'Motion poster · 2027' },
  { id: 'g8', title: 'Studio Type System', category: 'typography', workshopId: 'typography-playground', coverClass: 'cover--typography', coverTitle: 'Type<br><em>system.</em>', description: 'Sample pairing notes and hierarchy scale for a small studio\'s everyday documents.', meta: 'Type system · 2027' },
  { id: 'g9', title: 'Morning Launch Set', category: 'branding', workshopId: 'social-media-sprint', coverClass: 'cover--social', coverTitle: 'Stop<br>the <em>scroll.</em>', description: 'Sample campaign set adapting one visual hook across feed, story and carousel formats.', meta: 'Campaign set · 2027' },
  { id: 'g10', title: 'Spread No. 04', category: 'editorial', workshopId: 'editorial-layout', coverClass: 'cover--editorial', coverTitle: 'Spread<br><em>04.</em>', description: 'Sample editorial spread exploring margins, pull quotes and reading rhythm.', meta: 'Magazine layout · 2027' },
  { id: 'g11', title: 'Poster Day Poster', category: 'poster', workshopId: 'typography-playground', coverClass: 'cover--typography', coverTitle: 'Poster<br><em>day.</em>', description: 'Sample event poster using one oversized word and a strict lime type block.', meta: 'Event poster · 2027' },
  { id: 'g12', title: 'Onboarding Flow', category: 'uiux', workshopId: 'uiux-wireframing', coverClass: 'cover--uiux', coverTitle: 'Welcome<br><em>in.</em>', description: 'Sample three-step onboarding concept with clear hierarchy and friendly copy.', meta: 'UX concept · 2027' }
];

/* Instructor directory — illustrative demo profiles matched to workshop mentors */
const INSTRUCTOR_PROFILES = [
  { name: 'Alya Prameswari', role: 'Art Director', specialization: 'Photo Manipulation & Visual Storytelling', initials: 'AP', bio: 'Illustrative profile: leads image-reading and layered composition exercises.', skills: ['Photoshop', 'Masking', 'Colour grading', 'Image reading'] },
  { name: 'Bima Santosa', role: 'Brand Designer', specialization: 'Brand Identity & Logo Systems', initials: 'BS', bio: 'Illustrative profile: focuses on positioning, marks and usable brand kits.', skills: ['Branding', 'Logo sketching', 'Typography systems', 'Guidelines'] },
  { name: 'Nadia Kusuma', role: 'Illustrator', specialization: 'Vector Illustration & Characters', initials: 'NK', bio: 'Illustrative profile: teaches shape-first illustration with clean, bold paths.', skills: ['Vector shapes', 'Characters', 'Flat colour', 'Illustrator'] },
  { name: 'Raka Wijaya', role: 'Editorial Designer', specialization: 'Editorial Grids & Print Layout', initials: 'RW', bio: 'Illustrative profile: specialises in grids, hierarchy and print-ready spreads.', skills: ['Editorial grids', 'InDesign', 'Type hierarchy', 'Print prep'] },
  { name: 'Sena Aditya', role: 'Motion Designer', specialization: 'Colour & Motion', initials: 'SA', bio: 'Illustrative profile: builds colour scripts and short animated loops.', skills: ['After Effects', 'Colour scripting', 'Timing', 'Loop design'] },
  { name: 'Maya Larasati', role: 'Type Designer', specialization: 'Typography & Lettering', initials: 'ML', bio: 'Illustrative profile: explores letters as shapes, voice and volume.', skills: ['Type pairing', 'Lettering', 'Spacing', 'Poster type'] },
  { name: 'Kirana Dewi', role: 'Social Designer', specialization: 'Social Campaign Visuals', initials: 'KD', bio: 'Illustrative profile: makes scroll-stopping hooks and reusable templates.', skills: ['Campaigns', 'Templates', 'Figma', 'Mobile type'] },
  { name: 'Fajar Nugroho', role: 'Product Designer', specialization: 'Portfolio & UI Presentation', initials: 'FN', bio: 'Illustrative profile: helps designers sequence work into clear case studies.', skills: ['Case studies', 'Sequencing', 'UI flows', 'Presentation'] }
];

const BOOKING_STATUS = {
  confirmed: 'confirmed',
  cancelled: 'cancelled'
};

/**
 * Membuat objek booking lengkap dari workshop, tiket, dan data
 * peserta. Harga serta judul disalin agar riwayat tetap akurat
 * walaupun data master berubah.
 *
 * @param {Object} options
 * @param {Object} options.workshop Objek dari WORKSHOPS.
 * @param {Object} options.ticket   Objek dari TICKETS.
 * @param {number} options.qty      Jumlah kursi.
 * @param {Object} options.participant Data peserta.
 * @param {string} [options.id]     Kode booking, misalnya PX-M8K2QF.
 * @param {string} [options.createdAt] Waktu pembuatan ISO string.
 * @returns {Object}
 */
function createBooking(options) {
  const workshop = options.workshop;
  const ticket = options.ticket;
  const qty = Number(options.qty) || 1;
  const unitPrice = workshop.price + ticket.priceOffset;

  return {
    id: options.id || '',
    createdAt: options.createdAt || new Date().toISOString(),
    status: BOOKING_STATUS.confirmed,
    cancelledAt: null,
    workshopId: workshop.id,
    workshopTitle: workshop.title,
    workshopDate: workshop.date,
    workshopTime: workshop.time,
    duration: workshop.duration || '',
    location: workshop.location || 'PIXORA Studio, Yogyakarta',
    mode: workshop.mode || 'On-site',
    coverClass: workshop.coverClass || '',
    mentor: workshop.mentor.name,
    ticketId: ticket.id,
    ticketName: ticket.name,
    unitPrice: unitPrice,
    qty: qty,
    total: unitPrice * qty,
    participant: {
      fullName: options.participant.fullName,
      email: options.participant.email,
      phone: options.participant.phone,
      city: options.participant.city,
      experience: options.participant.experience,
      notes: options.participant.notes || ''
    }
  };
}

/* Akses terpusat untuk script halaman dan pengecekan manual
   melalui console browser. */
window.PIXORA_DATA = {
  categories: CATEGORIES,
  levels: LEVELS,
  tickets: TICKETS,
  workshops: WORKSHOPS,
  galleryCategories: GALLERY_CATEGORIES,
  galleryItems: GALLERY_ITEMS,
  instructorProfiles: INSTRUCTOR_PROFILES,
  storageKeys: STORAGE_KEYS,
  bookingStatus: BOOKING_STATUS,
  createBooking: createBooking
};
