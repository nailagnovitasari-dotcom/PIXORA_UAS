/* =========================================================
   PIXORA — js/workshops.js
   ---------------------------------------------------------
   Tahap 5–7: katalog interaktif, detail workshop, dan jadwal.
   Berisi pencarian, filter kategori dan level, sorting,
   render kartu dari js/data.js, empty state, reset filter,
   jumlah hasil, modal detail, deep link, dan timeline.
   Form pendaftaran berada di js/registration.js.
   ========================================================= */

(function () {
  'use strict';

  if (typeof WORKSHOPS === 'undefined' || typeof CATEGORIES === 'undefined' || typeof LEVELS === 'undefined') {
    return;
  }

  var grid = document.getElementById('workshop-grid');
  var searchInput = document.getElementById('workshop-search');
  var priceSelect = document.getElementById('price-filter');
  var levelSelect = document.getElementById('level-filter');
  var sortSelect = document.getElementById('sort-filter');
  var chipsEl = document.getElementById('category-chips');
  var countEl = document.getElementById('catalog-count');
  var noteEl = document.getElementById('catalog-note');
  var resetBtn = document.getElementById('catalog-reset');
  var timelineEl = document.getElementById('workshop-timeline');
  var scheduleMeta = document.getElementById('schedule-meta');
  var detailDialog = document.getElementById('workshop-detail');
  var detailCover = document.getElementById('detail-cover');
  var detailKicker = document.getElementById('detail-kicker');
  var detailCoverTitle = document.getElementById('detail-cover-title');
  var detailCoverNote = document.getElementById('detail-cover-note');
  var detailCoverMeta = document.getElementById('detail-cover-meta');
  var detailEyebrow = document.getElementById('detail-eyebrow');
  var detailTitle = document.getElementById('detail-title');
  var detailTagline = document.getElementById('detail-tagline');
  var detailDesc = document.getElementById('detail-desc');
  var detailFacts = document.getElementById('detail-facts');
  var detailLearn = document.getElementById('detail-learn');
  var detailOutcome = document.getElementById('detail-outcome');
  var detailSkills = document.getElementById('detail-skills');
  var detailAudience = document.getElementById('detail-audience');
  var detailExampleCover = document.getElementById('detail-example-cover');
  var detailExampleTitle = document.getElementById('detail-example-title');
  var detailExampleName = document.getElementById('detail-example-name');
  var detailExampleDesc = document.getElementById('detail-example-desc');
  var detailAgenda = document.getElementById('detail-agenda');
  var detailTools = document.getElementById('detail-tools');
  var detailMentorAvatar = document.getElementById('detail-mentor-avatar');
  var detailMentorName = document.getElementById('detail-mentor-name');
  var detailMentorRole = document.getElementById('detail-mentor-role');
  var detailPrice = document.getElementById('detail-price');
  var detailReserve = document.getElementById('detail-reserve');
  var detailWishlistBtn = document.getElementById('detail-wishlist');
  var detailCalendarBtn = document.getElementById('detail-calendar');
  var detailShareBtn = document.getElementById('detail-share');
  var wishlistToggleBtn = document.getElementById('wishlist-toggle');
  var wishlistCountEl = document.getElementById('wishlist-count');
  var detailClose = detailDialog ? detailDialog.querySelector('.modal__close') : null;

  if (!grid || !searchInput || !levelSelect || !sortSelect || !chipsEl || !countEl || !noteEl || !resetBtn) {
    return;
  }

  var detailReady = [
    detailDialog, detailClose, detailCover, detailKicker, detailCoverTitle,
    detailCoverNote, detailCoverMeta, detailEyebrow, detailTitle, detailTagline,
    detailDesc, detailFacts, detailLearn, detailOutcome, detailSkills, detailAudience,
    detailExampleCover, detailExampleTitle, detailExampleName, detailExampleDesc,
    detailAgenda, detailTools,
    detailMentorAvatar, detailMentorName, detailMentorRole, detailPrice, detailReserve,
    detailWishlistBtn, detailCalendarBtn, detailShareBtn
  ].every(function (element) {
    return Boolean(element);
  });

  var lastTrigger = null;
  var activeWorkshopId = null;

  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  var WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var LOW_SEAT_THRESHOLD = 8;

  var SORT_LABELS = {
    soonest: 'Soonest first',
    'price-low': 'Price: low to high',
    'price-high': 'Price: high to low',
    rating: 'Most loved'
  };

  var state = {
    query: '',
    category: 'all',
    level: 'all',
    price: 'all',
    sort: 'soonest',
    wishlistOnly: false
  };
  var scheduleState = { month: 'all', category: 'all', status: 'all' };

  var searchIndex = {};

  var comparators = {
    soonest: function (a, b) {
      return a.date.localeCompare(b.date);
    },
    'price-low': function (a, b) {
      return a.price - b.price || a.date.localeCompare(b.date);
    },
    'price-high': function (a, b) {
      return b.price - a.price || a.date.localeCompare(b.date);
    },
    rating: function (a, b) {
      return b.rating - a.rating || b.reviews - a.reviews || a.date.localeCompare(b.date);
    }
  };

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatRupiah(value) {
    return 'Rp ' + Number(value).toLocaleString('id-ID');
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function parseDate(isoDate) {
    return new Date(isoDate + 'T00:00:00');
  }

  function formatDateShort(isoDate) {
    var date = parseDate(isoDate);
    return pad2(date.getDate()) + ' ' + MONTHS_SHORT[date.getMonth()] + ' ' + date.getFullYear();
  }

  function formatDateLong(isoDate) {
    var date = parseDate(isoDate);
    return WEEKDAYS_SHORT[date.getDay()] + ', ' + date.getDate() + ' ' +
      MONTHS_LONG[date.getMonth()] + ' ' + date.getFullYear();
  }

  function getWorkshopById(workshopId) {
    return WORKSHOPS.find(function (workshop) {
      return workshop.id === workshopId;
    }) || null;
  }

  function getCategoryLabel(categoryId) {
    var category = CATEGORIES.find(function (item) {
      return item.id === categoryId;
    });
    return category ? category.label : categoryId;
  }

  function getLevelLabel(levelId) {
    var level = LEVELS.find(function (item) {
      return item.id === levelId;
    });
    return level ? level.label : levelId;
  }

  function getSeatsLeft(workshop) {
    if (window.PIXORA && typeof window.PIXORA.getSeatsLeft === 'function') {
      return window.PIXORA.getSeatsLeft(workshop);
    }

    return Math.max(0, workshop.capacity - workshop.seatsTaken);
  }

  var WISHLIST_KEY = typeof STORAGE_KEYS !== 'undefined' && STORAGE_KEYS.wishlist
    ? STORAGE_KEYS.wishlist
    : 'pixora.wishlist.v1';

  function readWishlist() {
    try {
      var parsed = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (id) {
        return typeof id === 'string' && WORKSHOPS.some(function (w) { return w.id === id; });
      });
    } catch (error) {
      return [];
    }
  }

  function writeWishlist(ids) {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
      return true;
    } catch (error) {
      return false;
    }
  }

  function isWishlisted(workshopId) {
    return readWishlist().indexOf(workshopId) !== -1;
  }

  function showToast(message) {
    if (window.PIXORA && typeof window.PIXORA.showToast === 'function') {
      window.PIXORA.showToast(message);
    }
  }

  function syncWishlistUI() {
    var ids = readWishlist();

    if (wishlistCountEl) wishlistCountEl.textContent = String(ids.length);
    if (wishlistToggleBtn) {
      wishlistToggleBtn.setAttribute('aria-pressed', String(state.wishlistOnly));
      wishlistToggleBtn.classList.toggle('is-active', state.wishlistOnly);
    }

    document.querySelectorAll('[data-wishlist-toggle]').forEach(function (button) {
      var workshop = getWorkshopById(button.dataset.wishlistToggle);
      var active = workshop ? isWishlisted(workshop.id) : false;
      button.setAttribute('aria-pressed', String(active));
      var heart = button.querySelector('.wishlist-heart');
      if (heart) heart.textContent = active ? '♥' : '♡';
      if (button === detailWishlistBtn && workshop) {
        button.textContent = active ? '♥ Saved to wishlist' : '♡ Save to wishlist';
      }
    });
  }

  function toggleWishlist(workshopId) {
    var workshop = getWorkshopById(workshopId);
    if (!workshop) return;

    var ids = readWishlist();
    var exists = ids.indexOf(workshopId) !== -1;
    var next = exists
      ? ids.filter(function (id) { return id !== workshopId; })
      : ids.concat(workshopId);

    if (!writeWishlist(next)) {
      showToast('Wishlist could not be saved in this browser.');
      return;
    }

    syncWishlistUI();
    if (state.wishlistOnly) renderCatalog();
    showToast(exists
      ? workshop.title + ' removed from your wishlist.'
      : workshop.title + ' saved to your wishlist.');
  }

  function buildSearchIndex() {
    WORKSHOPS.forEach(function (workshop) {
      var date = new Date(workshop.date + 'T00:00:00');
      searchIndex[workshop.id] = normalize([
        workshop.title,
        workshop.tagline,
        workshop.category,
        getCategoryLabel(workshop.category),
        workshop.level,
        workshop.mentor.name,
        workshop.location,
        workshop.mode,
        workshop.tags.join(' '),
        workshop.tools.join(' '),
        (workshop.skills || []).join(' '),
        workshop.audience || '',
        workshop.outcome || '',
        workshop.example ? workshop.example.title + ' ' + workshop.example.description : '',
        MONTHS_LONG[date.getMonth()],
        MONTHS_SHORT[date.getMonth()],
        workshop.date
      ].join(' '));
    });
  }

  function matchesQuery(workshop, query) {
    if (!query) {
      return true;
    }

    var haystack = searchIndex[workshop.id] || '';
    var tokens = query.split(' ');

    for (var i = 0; i < tokens.length; i += 1) {
      if (haystack.indexOf(tokens[i]) === -1) {
        return false;
      }
    }

    return true;
  }

  function getResults() {
    var query = normalize(state.query);

    var results = WORKSHOPS.filter(function (workshop) {
      if (state.category !== 'all' && workshop.category !== state.category) {
        return false;
      }

      if (state.level !== 'all' && workshop.level.toLowerCase() !== state.level) {
        return false;
      }
      if (state.price === 'under300' && workshop.price >= 300000) return false;
      if (state.price === 'mid' && (workshop.price < 300000 || workshop.price > 400000)) return false;
      if (state.price === 'over400' && workshop.price <= 400000) return false;

      if (state.wishlistOnly && !isWishlisted(workshop.id)) {
        return false;
      }

      return matchesQuery(workshop, query);
    });

    results.sort(comparators[state.sort] || comparators.soonest);
    return results;
  }

  function createElement(tagName, className, text) {
    var element = document.createElement(tagName);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  /* Poster artwork for a workshop. The <img> is removed on error so the
     CSS coverClass poster underneath remains as a consistent fallback. */
  function appendCoverArt(cover, workshop, decorative) {
    if (!workshop.cover) return;
    var art = document.createElement('img');
    art.className = 'cover-art';
    art.src = workshop.cover;
    art.alt = decorative ? '' : (workshop.coverAlt || (workshop.title + ' poster artwork — ' + workshop.tagline));
    art.width = 800; art.height = 600;
    art.loading = 'lazy'; art.decoding = 'async';
    art.addEventListener('error', function () {
      art.remove();
      cover.classList.remove('has-art');
      var scrim = cover.querySelector('.cover-scrim'); if (scrim) scrim.remove();
    });
    cover.classList.add('has-art');
    cover.appendChild(art);
    cover.appendChild(createElement('span', 'cover-scrim'));
  }

  function createCard(workshop) {
    var card = createElement('article', 'work-card');
    card.dataset.workshopId = workshop.id;

    var cover = createElement('div', 'work-cover ' + workshop.coverClass);
    appendCoverArt(cover, workshop, false);
    var kicker = createElement(
      'span',
      'cover-kicker',
      getCategoryLabel(workshop.category) + ' · Lab ' + String(workshop.lab).padStart(2, '0')
    );
    kicker.setAttribute('aria-hidden', 'true');
    cover.appendChild(kicker);

    var coverTitle = createElement('span', 'cover-title');
    if (workshop.coverNote) {
      coverTitle.className += ' cover-title--xl';
    }
    coverTitle.innerHTML = workshop.coverTitle;
    coverTitle.setAttribute('aria-hidden', 'true');
    cover.appendChild(coverTitle);

    if (workshop.coverNote) {
      var note = createElement('span', 'cover-note', workshop.coverNote);
      note.setAttribute('aria-hidden', 'true');
      cover.appendChild(note);
    }

    var city = workshop.location.split(',').pop().trim();
    var meta = createElement('span', 'cover-meta', formatDateShort(workshop.date) + ' · ' + city);
    meta.setAttribute('aria-hidden', 'true');
    cover.appendChild(meta);
    cover.appendChild(createElement('span', 'cover-shape'));
    card.appendChild(cover);

    var body = createElement('div', 'work-card__body');
    var meta = createElement('div', 'work-card__meta');
    meta.appendChild(createElement('span', 'work-card__no', 'No. ' + pad2(workshop.lab)));
    meta.appendChild(createElement('span', 'tag', getCategoryLabel(workshop.category)));
    meta.appendChild(createElement('span', 'level level--' + workshop.level.toLowerCase(), workshop.level));
    var badgeSeats = getSeatsLeft(workshop);
    if (badgeSeats > 0 && badgeSeats <= 5) {
      meta.appendChild(createElement('span', 'seat-badge', 'Almost full'));
    }
    body.appendChild(meta);

    body.appendChild(createElement('h3', 'work-card__title', workshop.title));
    body.appendChild(createElement('p', 'work-card__tagline', workshop.tagline));
    body.appendChild(createElement(
      'p',
      'work-card__info',
      'With ' + workshop.mentor.name + ' · ' + workshop.time + ' WIB'
    ));

    if (workshop.outcome) {
      body.appendChild(createElement('p', 'work-card__outcome', workshop.outcome));
    }

    var foot = createElement('div', 'work-card__foot');
    var price = createElement('div', 'price');
    price.appendChild(createElement('span', '', 'From'));
    price.appendChild(createElement('strong', '', formatRupiah(workshop.price)));
    foot.appendChild(price);

    var seatsLeft = getSeatsLeft(workshop);
    var seatNote = createElement(
      'div',
      seatsLeft <= LOW_SEAT_THRESHOLD ? 'seat-note seat-note--low' : 'seat-note'
    );
    seatNote.appendChild(createElement('span', '', seatsLeft + (seatsLeft === 1 ? ' seat left' : ' seats left')));

    var meter = createElement('span', 'seat-meter');
    meter.style.setProperty('--fill', Math.round((seatsLeft / workshop.capacity) * 100) + '%');
    meter.appendChild(createElement('span', ''));
    seatNote.appendChild(meter);
    foot.appendChild(seatNote);
    body.appendChild(foot);
    card.appendChild(body);

    var link = createElement('a', 'work-card__link');
    link.href = 'workshops.html?workshop=' + encodeURIComponent(workshop.id);
    link.appendChild(createElement('span', 'visually-hidden', 'View details for ' + workshop.title));
    card.appendChild(link);

    var wishlisted = isWishlisted(workshop.id);
    var wishlistBtn = createElement('button', 'wishlist-btn');
    wishlistBtn.type = 'button';
    wishlistBtn.dataset.wishlistToggle = workshop.id;
    wishlistBtn.setAttribute('aria-pressed', String(wishlisted));
    wishlistBtn.setAttribute('aria-label', (wishlisted ? 'Remove ' : 'Save ') + workshop.title + ' to wishlist');
    wishlistBtn.title = (wishlisted ? 'Remove from wishlist' : 'Save to wishlist');
    wishlistBtn.appendChild(createElement('span', 'wishlist-heart', wishlisted ? '♥' : '♡'));
    card.appendChild(wishlistBtn);

    return card;
  }

  function createEmptyState() {
    var empty = createElement('div', 'catalog-empty');
    empty.appendChild(createElement('span', 'catalog-empty__count', '0 / 8'));

    var eyebrow = createElement('p', 'eyebrow');
    var dot = createElement('span', 'eyebrow-dot');
    dot.setAttribute('aria-hidden', 'true');
    eyebrow.appendChild(dot);
    eyebrow.appendChild(document.createTextNode('No match'));
    empty.appendChild(eyebrow);

    empty.appendChild(createElement('h3', '', 'No workshops match that search.'));
    empty.appendChild(createElement(
      'p',
      '',
      'Try a different keyword, category, or level — or reset the filters.'
    ));

    var reset = createElement('button', 'btn btn--primary', 'Reset filters');
    reset.type = 'button';
    reset.addEventListener('click', resetFilters);
    empty.appendChild(reset);

    return empty;
  }

  function updateResultSummary(count) {
    var query = normalize(state.query);
    var parts = [];

    if (!query && state.category === 'all' && state.level === 'all') {
      parts.push('all levels');
    }

    if (query) {
      parts.push('“' + query + '”');
    }

    if (state.category !== 'all') {
      parts.push(getCategoryLabel(state.category));
    }

    if (state.level !== 'all') {
      parts.push(getLevelLabel(state.level));
    }

    parts.push(SORT_LABELS[state.sort] || SORT_LABELS.soonest);

    countEl.textContent = '';
    countEl.appendChild(createElement('strong', '', String(count)));
    countEl.appendChild(document.createTextNode(' ' + (count === 1 ? 'workshop' : 'workshops') + ' shown'));
    noteEl.textContent = 'Showing ' + parts.join(' · ');
  }

  function isFilterActive() {
    return normalize(state.query) !== ''
      || state.category !== 'all'
      || state.level !== 'all'
      || state.price !== 'all'
      || state.sort !== 'soonest';
  }

  function syncCategoryChips() {
    var chips = chipsEl.querySelectorAll('.chip');

    for (var i = 0; i < chips.length; i += 1) {
      var active = chips[i].dataset.category === state.category;
      chips[i].classList.toggle('is-active', active);
      chips[i].setAttribute('aria-pressed', String(active));
    }
  }

  function renderCategoryChips() {
    chipsEl.textContent = '';
    chipsEl.appendChild(createChip('all', 'All'));

    CATEGORIES.forEach(function (category) {
      chipsEl.appendChild(createChip(category.id, category.label));
    });
  }

  function createChip(categoryId, label) {
    var chip = createElement('button', 'chip', label);
    chip.type = 'button';
    chip.dataset.category = categoryId;
    chip.setAttribute('aria-controls', 'workshop-grid');
    chip.setAttribute('aria-pressed', String(state.category === categoryId));

    if (state.category === categoryId) {
      chip.classList.add('is-active');
    }

    return chip;
  }

  function renderLevelOptions() {
    LEVELS.forEach(function (level) {
      var option = document.createElement('option');
      option.value = level.id;
      option.textContent = level.label;
      levelSelect.appendChild(option);
    });
  }

  function renderCatalog() {
    var results = getResults();

    grid.textContent = '';

    if (results.length === 0) {
      grid.appendChild(createEmptyState());
    } else {
      var fragment = document.createDocumentFragment();
      results.forEach(function (workshop) {
        fragment.appendChild(createCard(workshop));
      });
      grid.appendChild(fragment);
    }

    updateResultSummary(results.length);
    syncCategoryChips();
    resetBtn.hidden = !isFilterActive();
    grid.setAttribute('aria-busy', 'false');
    syncWishlistUI();
  }

  /* -------------------------------------------------------
     Detail workshop
     ------------------------------------------------------- */
  function appendFact(label, value) {
    var item = document.createElement('li');
    item.appendChild(createElement('span', '', label));
    item.appendChild(createElement('strong', '', value));
    detailFacts.appendChild(item);
  }

  function fillDetail(workshop) {
    var categoryLabel = getCategoryLabel(workshop.category);
    var seatsLeft = getSeatsLeft(workshop);

    detailCover.className = 'modal__cover has-art ' + workshop.coverClass;
    var detailArt = document.getElementById('detail-cover-art');
    if (detailArt) {
      detailArt.onerror = function () {
        detailArt.removeAttribute('src');
        detailArt.style.display = 'none';
        detailCover.classList.remove('has-art');
        var scrim = detailCover.querySelector('.cover-scrim'); if (scrim) scrim.remove();
      };
      detailArt.style.display = '';
      detailArt.alt = workshop.coverAlt || (workshop.title + ' poster artwork — ' + workshop.tagline);
      detailArt.src = workshop.cover || '';
    }
    detailKicker.textContent = categoryLabel + ' · Lab ' + pad2(workshop.lab);
    detailCoverTitle.className = workshop.coverNote ? 'cover-title cover-title--xl' : 'cover-title';
    detailCoverTitle.innerHTML = workshop.coverTitle;
    detailCoverNote.textContent = workshop.coverNote || '';
    detailCoverNote.hidden = !workshop.coverNote;
    detailCoverMeta.textContent = workshop.location;

    detailEyebrow.textContent = categoryLabel + ' · ' + workshop.level;
    detailTitle.textContent = workshop.title;
    detailTagline.textContent = workshop.tagline;

    detailDesc.textContent = '';
    workshop.description.split(/\n\n+/).forEach(function (paragraph) {
      detailDesc.appendChild(createElement('p', '', paragraph));
    });

    detailFacts.textContent = '';
    appendFact('Date', formatDateLong(workshop.date));
    appendFact('Time', workshop.time + ' WIB');
    appendFact('Duration', workshop.duration);
    appendFact('Location', workshop.location);
    appendFact('Mode', workshop.mode);
    appendFact('Seats', seatsLeft + ' of ' + workshop.capacity + ' left');
    appendFact('Rating', workshop.rating.toFixed(1) + ' / 5 · ' + workshop.reviews + ' reviews');
    appendFact('Lab', 'Lab ' + pad2(workshop.lab) + ' of ' + pad2(WORKSHOPS.length));

    detailLearn.textContent = '';
    workshop.learn.forEach(function (point) {
      detailLearn.appendChild(createElement('li', '', point));
    });

    detailOutcome.textContent = workshop.outcome || '';

    detailSkills.textContent = '';
    (workshop.skills || []).forEach(function (skill) {
      detailSkills.appendChild(createElement('li', 'tag', skill));
    });

    detailAudience.textContent = workshop.audience || '';

    if (workshop.example && detailExampleCover) {
      detailExampleCover.className = 'modal__example-cover ' + workshop.example.coverClass;
      detailExampleTitle.className = workshop.example.coverNote ? 'cover-title cover-title--xl' : 'cover-title';
      detailExampleTitle.innerHTML = workshop.example.coverTitle;
      detailExampleName.textContent = workshop.example.title;
      detailExampleDesc.textContent = workshop.example.description;
    }

    if (detailWishlistBtn) {
      var wishlisted = isWishlisted(workshop.id);
      detailWishlistBtn.dataset.wishlistToggle = workshop.id;
      detailWishlistBtn.setAttribute('aria-pressed', String(wishlisted));
      detailWishlistBtn.textContent = wishlisted ? '♥ Saved to wishlist' : '♡ Save to wishlist';
    }

    detailAgenda.textContent = '';
    workshop.agenda.forEach(function (entry) {
      var item = document.createElement('li');
      item.appendChild(createElement('time', '', entry.time));
      item.appendChild(createElement('span', '', entry.title));
      detailAgenda.appendChild(item);
    });

    detailTools.textContent = '';
    workshop.tools.forEach(function (tool) {
      detailTools.appendChild(createElement('li', 'tag', tool));
    });

    detailMentorAvatar.textContent = workshop.mentor.initials;
    detailMentorName.textContent = workshop.mentor.name;
    detailMentorRole.textContent = workshop.mentor.role + ' · teaches ' + workshop.mentor.teaches;

    detailPrice.textContent = formatRupiah(workshop.price);
    detailReserve.hidden = seatsLeft === 0;
    detailReserve.setAttribute('aria-disabled', String(seatsLeft === 0));
    detailReserve.href = 'registration.html?workshop=' + encodeURIComponent(workshop.id);
  }

  function escapeIcs(value) {
    return String(value || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function formatIcsDateTime(date) {
    function pad(value) { return String(value).padStart(2, '0'); }
    return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) +
      'T' + pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());
  }

  function workshopDateTime(workshop, timePart) {
    var date = parseDate(workshop.date);
    var parts = String(timePart || '09:00').trim().split(':');
    date.setHours(Number(parts[0]) || 0, Number(parts[1]) || 0, 0, 0);
    return date;
  }

  function downloadCalendarFile(workshop) {
    var range = String(workshop.time || '').split('–');
    var start = workshopDateTime(workshop, range[0]);
    var end = workshopDateTime(workshop, range[1] || range[0]);
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//PIXORA//Creative Workshops//EN',
      'BEGIN:VEVENT',
      'UID:' + workshop.id + '@pixora.local',
      'DTSTAMP:' + formatIcsDateTime(new Date()),
      'DTSTART:' + formatIcsDateTime(start),
      'DTEND:' + formatIcsDateTime(end),
      'SUMMARY:' + escapeIcs(workshop.title + ' — PIXORA'),
      'LOCATION:' + escapeIcs(workshop.location),
      'DESCRIPTION:' + escapeIcs(workshop.tagline + ' Mentor: ' + workshop.mentor.name + '. Duration: ' + workshop.duration + '.'),
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'pixora-' + workshop.id + '.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Calendar file downloaded for ' + workshop.title + '.');
  }

  function shareWorkshop(workshop) {
    var url = new URL('workshops.html?workshop=' + encodeURIComponent(workshop.id), window.location.href).href;
    var shareData = {
      title: workshop.title + ' — PIXORA',
      text: workshop.tagline,
      url: url
    };

    function fallbackCopy() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast('Workshop link copied.');
        }).catch(function () {
          window.prompt('Copy this workshop link:', url);
        });
      } else {
        window.prompt('Copy this workshop link:', url);
      }
    }

    if (navigator.share) {
      navigator.share(shareData).catch(function (error) {
        if (!error || error.name !== 'AbortError') fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  function syncWorkshopParam(workshopId) {
    try {
      var url = new URL(window.location.href);

      if (workshopId) {
        url.searchParams.set('workshop', workshopId);
      } else {
        url.searchParams.delete('workshop');
      }

      window.history.replaceState(null, '', url.href);
    } catch (error) {
      /* URL tidak dapat diperbarui; modal tetap berfungsi. */
    }
  }

  function focusAfterClose() {
    var target = lastTrigger && document.contains(lastTrigger) ? lastTrigger : null;

    if (!target && activeWorkshopId) {
      target = document.querySelector(
        '.work-card[data-workshop-id="' + activeWorkshopId + '"] .work-card__link'
      );
    }

    lastTrigger = null;
    activeWorkshopId = null;

    if (target) {
      target.focus();
    }
  }

  function handleDetailClosed() {
    syncWorkshopParam(null);
    focusAfterClose();
  }

  function openDetail(workshopId, trigger) {
    if (!detailReady) {
      return;
    }

    var workshop = getWorkshopById(workshopId);

    if (!workshop) {
      return;
    }

    fillDetail(workshop);
    activeWorkshopId = workshop.id;
    lastTrigger = trigger || null;

    if (!detailDialog.open) {
      if (typeof detailDialog.showModal === 'function') {
        detailDialog.showModal();
      } else {
        detailDialog.setAttribute('open', '');
      }

      detailClose.focus({ preventScroll: true });
    }

    syncWorkshopParam(workshop.id);
  }

  function closeDetail() {
    if (!detailReady || !detailDialog.open) {
      return;
    }

    if (typeof detailDialog.close === 'function') {
      detailDialog.close();
    } else {
      detailDialog.removeAttribute('open');
      handleDetailClosed();
    }
  }

  /* -------------------------------------------------------
     Timeline jadwal
     ------------------------------------------------------- */
  function createTimelineItem(workshop) {
    var item = createElement('li', 'timeline-item');
    var date = parseDate(workshop.date);

    var day = createElement('time', 'timeline-date');
    day.dateTime = workshop.date;
    day.appendChild(createElement('strong', '', pad2(date.getDate())));
    day.appendChild(createElement('span', '', WEEKDAYS_SHORT[date.getDay()]));
    item.appendChild(day);

    var main = createElement('div', 'timeline-main');
    var tags = createElement('div', 'timeline-tags');
    tags.appendChild(createElement('span', 'tag', getCategoryLabel(workshop.category)));
    tags.appendChild(createElement(
      'span',
      'level level--' + workshop.level.toLowerCase(),
      workshop.level
    ));
    main.appendChild(tags);
    main.appendChild(createElement('h4', '', workshop.title));
    main.appendChild(createElement(
      'p',
      '',
      workshop.mentor.name + ' · ' + workshop.time + ' WIB · ' + workshop.location
    ));
    item.appendChild(main);

    var seatsLeft = getSeatsLeft(workshop);
    var side = createElement('div', 'timeline-side');
    side.appendChild(createElement(
      'span',
      seatsLeft <= LOW_SEAT_THRESHOLD ? 'timeline-seats timeline-seats--low' : 'timeline-seats',
      seatsLeft + (seatsLeft === 1 ? ' seat left' : ' seats left')
    ));
    if (seatsLeft > 0 && seatsLeft <= 5) {
      side.appendChild(createElement('span', 'seat-badge', 'Almost full'));
    }

    var link = createElement('a', 'text-link');
    link.href = 'workshops.html?workshop=' + encodeURIComponent(workshop.id);
    link.dataset.workshopId = workshop.id;
    link.appendChild(document.createTextNode('Details '));
    var arrow = createElement('span', '', '→');
    arrow.setAttribute('aria-hidden', 'true');
    link.appendChild(arrow);
    side.appendChild(link);

    item.appendChild(side);
    return item;
  }

  function createTimelineMonth(group) {
    var month = createElement('div', 'timeline-month');
    var head = createElement('div', 'timeline-month__head');
    head.appendChild(createElement('h3', '', MONTHS_LONG[group.month]));
    head.appendChild(createElement('span', '', String(group.year)));
    month.appendChild(head);

    var list = createElement('ol', 'timeline-list');
    group.workshops.forEach(function (workshop) {
      list.appendChild(createTimelineItem(workshop));
    });
    month.appendChild(list);

    return month;
  }

  function renderTimeline() {
    if (!timelineEl) {
      return;
    }
    var monthSel = document.getElementById('schedule-month');
    var catSel = document.getElementById('schedule-category');
    var statusSel = document.getElementById('schedule-status');
    if (monthSel && monthSel.options.length <= 1) {
      var seen = {};
      WORKSHOPS.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).forEach(function (w) {
        var d = parseDate(w.date); var key = d.getFullYear() + '-' + d.getMonth();
        if (!seen[key]) { seen[key] = true; var o = document.createElement('option'); o.value = key; o.textContent = MONTHS_LONG[d.getMonth()] + ' ' + d.getFullYear(); monthSel.appendChild(o); }
      });
      CATEGORIES.forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.label; catSel.appendChild(o); });
      [monthSel, catSel, statusSel].forEach(function (sel) {
        sel.addEventListener('change', function () {
          scheduleState.month = monthSel.value; scheduleState.category = catSel.value; scheduleState.status = statusSel.value;
          renderTimeline();
        });
      });
    }
    var ordered = WORKSHOPS.slice().filter(function (w) {
      var d = parseDate(w.date); var key = d.getFullYear() + '-' + d.getMonth();
      if (scheduleState.month !== 'all' && scheduleState.month && key !== scheduleState.month) return false;
      if (scheduleState.category !== 'all' && scheduleState.category && w.category !== scheduleState.category) return false;
      var left = getSeatsLeft(w);
      if (scheduleState.status === 'available' && left <= 5) return false;
      if (scheduleState.status === 'almost' && !(left > 0 && left <= 5)) return false;
      if (scheduleState.status === 'soldout' && left !== 0) return false;
      return true;
    }).sort(function (a, b) {
      return a.date.localeCompare(b.date);
    });
    var groups = [];
    var groupMap = {};

    ordered.forEach(function (workshop) {
      var date = parseDate(workshop.date);
      var key = date.getFullYear() + '-' + date.getMonth();

      if (!groupMap[key]) {
        groupMap[key] = {
          month: date.getMonth(),
          year: date.getFullYear(),
          workshops: []
        };
        groups.push(groupMap[key]);
      }

      groupMap[key].workshops.push(workshop);
    });

    timelineEl.textContent = '';
    var sc = document.getElementById('schedule-count');
    if (sc) sc.textContent = ordered.length + (ordered.length === 1 ? ' session' : ' sessions') + ' shown · All times WIB';
    if (!ordered.length) {
      var e = createElement('div', 'empty-state');
      e.appendChild(createElement('h3', '', 'No sessions match those schedule filters.'));
      var rb = createElement('button', 'btn btn--primary btn--sm', 'Reset schedule filters');
      rb.type = 'button';
      rb.addEventListener('click', function () {
        scheduleState = { month: 'all', category: 'all', status: 'all' };
        if (monthSel) monthSel.value = 'all'; if (catSel) catSel.value = 'all'; if (statusSel) statusSel.value = 'all';
        renderTimeline();
      });
      e.appendChild(rb); timelineEl.appendChild(e); return;
    }
    groups.forEach(function (group) {
      timelineEl.appendChild(createTimelineMonth(group));
    });

    if (scheduleMeta) {
      var times = [];

      ordered.forEach(function (workshop) {
        if (times.indexOf(workshop.time) === -1) {
          times.push(workshop.time);
        }
      });

      scheduleMeta.textContent = (times.length === 1 ? 'All sessions' : 'Session times') +
        ' · ' + times.join(' · ') + ' WIB';
    }
  }

  function applyInitialUrlFilters() {
    var params = new URLSearchParams(window.location.search);
    var category = params.get('category');
    var query = params.get('q');

    if (category && CATEGORIES.some(function (item) {
      return item.id === category;
    })) {
      state.category = category;
    }

    if (query) {
      state.query = query;
      searchInput.value = query;
    }
  }

  function openDeepLink() {
    var params = new URLSearchParams(window.location.search);
    var workshopId = params.get('workshop');

    if (workshopId) {
      openDetail(workshopId, null);
    }
  }

  function resetFilters() {
    state.query = '';
    state.category = 'all';
    state.level = 'all';
    state.sort = 'soonest';
    state.price = 'all';
    state.wishlistOnly = false;

    searchInput.value = '';
    levelSelect.value = 'all';
    if (priceSelect) priceSelect.value = 'all';
    sortSelect.value = 'soonest';

    renderCatalog();
    searchInput.focus();
  }

  searchInput.addEventListener('input', function () {
    state.query = searchInput.value;
    renderCatalog();
  });

  levelSelect.addEventListener('change', function () {
    state.level = levelSelect.value;
    renderCatalog();
  });

  sortSelect.addEventListener('change', function () {
    state.sort = sortSelect.value;
    renderCatalog();
  });
  if (priceSelect) priceSelect.addEventListener('change', function () {
    state.price = priceSelect.value;
    renderCatalog();
  });

  chipsEl.addEventListener('click', function (event) {
    var chip = event.target.closest('.chip');

    if (!chip) {
      return;
    }

    var category = chip.dataset.category || 'all';

    // Klik chip yang sedang aktif menghapus filter kategori tersebut.
    state.category = category !== 'all' && category === state.category ? 'all' : category;
    renderCatalog();
  });

  resetBtn.addEventListener('click', resetFilters);

  if (wishlistToggleBtn) {
    wishlistToggleBtn.addEventListener('click', function () {
      state.wishlistOnly = !state.wishlistOnly;
      renderCatalog();
    });
  }

  function handleWorkshopLinkClick(event) {
    var wishlistButton = event.target.closest('[data-wishlist-toggle]');

    if (wishlistButton) {
      event.preventDefault();
      event.stopPropagation();
      toggleWishlist(wishlistButton.dataset.wishlistToggle);
      return;
    }

    var link = event.target.closest('.work-card__link, .timeline-side .text-link, a[data-workshop-id]');

    if (!link) {
      return;
    }

    // Ctrl/Cmd klik tetap membuka deep link di tab baru seperti biasa.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    var holder = link.closest('[data-workshop-id]');
    var workshopId = link.dataset.workshopId || (holder ? holder.dataset.workshopId : '');

    if (!workshopId) {
      return;
    }

    event.preventDefault();
    openDetail(workshopId, link);
  }

  grid.addEventListener('click', handleWorkshopLinkClick);

  if (timelineEl) {
    timelineEl.addEventListener('click', handleWorkshopLinkClick);
  }

  if (detailReady) {
    detailClose.addEventListener('click', closeDetail);

    detailWishlistBtn.addEventListener('click', function () {
      if (activeWorkshopId) toggleWishlist(activeWorkshopId);
    });

    detailCalendarBtn.addEventListener('click', function () {
      var workshop = getWorkshopById(activeWorkshopId);
      if (workshop) downloadCalendarFile(workshop);
    });

    detailShareBtn.addEventListener('click', function () {
      var workshop = getWorkshopById(activeWorkshopId);
      if (workshop) shareWorkshop(workshop);
    });

    detailDialog.addEventListener('close', handleDetailClosed);

    detailDialog.addEventListener('click', function (event) {
      // Klik pada backdrop dialog, bukan pada panel/isinya.
      if (event.target === detailDialog) {
        closeDetail();
      }
    });

    // Fallback untuk browser tanpa dukungan penuh <dialog>;
    // browser modern juga menangani Escape secara bawaan.
    detailDialog.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeDetail();
      }
    });
  }

  buildSearchIndex();
  applyInitialUrlFilters();
  renderCategoryChips();
  renderLevelOptions();
  renderCatalog();
  renderTimeline();
  openDeepLink();
})();
