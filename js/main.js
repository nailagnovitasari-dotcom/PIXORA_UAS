/* =========================================================
   PIXORA — js/main.js
   ---------------------------------------------------------
   Tahap 1–10: kerangka project, desain visual, katalog,
   detail, jadwal, form, riwayat, interaksi tambahan,
   dan integrasi.
   Berisi navigasi responsif, featured Home, toast, animasi
   reveal, FAQ accordion berbasis jQuery lokal, dan tahun
   footer. Fitur katalog berada di js/workshops.js; form dan
   riwayat berada di js/registration.js.
   ========================================================= */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------
     Navigasi responsif
     ------------------------------------------------------- */
  function initNav() {
    var header = document.querySelector('.site-header');
    var toggle = document.querySelector('.nav-toggle');
    var primaryNav = document.getElementById('primary-nav');

    if (!header || !toggle || !primaryNav) {
      return;
    }

    function setMenu(open) {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    function isMenuOpen() {
      return header.classList.contains('is-open');
    }

    toggle.addEventListener('click', function () {
      setMenu(!isMenuOpen());
    });

    primaryNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setMenu(false);
      }
    });

    document.addEventListener('click', function (event) {
      if (isMenuOpen() && !header.contains(event.target)) {
        setMenu(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isMenuOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && isMenuOpen()) {
        setMenu(false);
      }
    });
  }

  /* -------------------------------------------------------
     Toast / notifikasi singkat
     ------------------------------------------------------- */
  var toastEl = null;
  var toastTextEl = null;
  var toastTimer = null;
  var toastHideTimer = null;
  var toastReturnFocus = null;

  function ensureToast() {
    if (toastEl) {
      return toastEl;
    }

    toastEl = document.createElement('div');
    toastEl.className = 'pixora-toast';
    toastEl.id = 'pixora-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.hidden = true;

    toastTextEl = document.createElement('span');
    toastTextEl.className = 'pixora-toast__text';
    toastEl.appendChild(toastTextEl);

    var closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'pixora-toast__close';
    closeButton.setAttribute('aria-label', 'Dismiss notification');
    closeButton.textContent = '×';
    closeButton.addEventListener('click', function () {
      hideToast(true);
    });
    toastEl.appendChild(closeButton);

    document.body.appendChild(toastEl);
    return toastEl;
  }

  function hideToast(returnFocus) {
    if (!toastEl) {
      return;
    }

    window.clearTimeout(toastTimer);
    toastEl.classList.remove('is-visible');

    window.clearTimeout(toastHideTimer);
    toastHideTimer = window.setTimeout(function () {
      if (toastEl) {
        toastEl.hidden = true;
      }
    }, prefersReducedMotion ? 0 : 180);

    if (returnFocus && toastReturnFocus && document.contains(toastReturnFocus)) {
      toastReturnFocus.focus({ preventScroll: true });
    }

    toastReturnFocus = null;
  }

  function showToast(message) {
    if (!message) {
      return;
    }

    ensureToast();
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastHideTimer);

    if (document.activeElement && document.activeElement !== toastEl &&
        !toastEl.contains(document.activeElement)) {
      toastReturnFocus = document.activeElement;
    }

    toastTextEl.textContent = String(message);
    toastEl.hidden = false;

    window.requestAnimationFrame(function () {
      toastEl.classList.add('is-visible');
    });

    toastTimer = window.setTimeout(function () {
      hideToast(false);
    }, 4500);
  }

  function getStoredBookings() {
    try {
      var api = window.PIXORA_DATA;
      var key = api && api.storageKeys ? api.storageKeys.bookings : 'pixora.bookings.v1';
      var parsed = JSON.parse(window.localStorage.getItem(key) || '[]');

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(function (booking) {
        return Boolean(booking) && typeof booking === 'object' &&
          !Array.isArray(booking) &&
          typeof booking.workshopId === 'string' &&
          Number.isInteger(Number(booking.qty)) && Number(booking.qty) > 0;
      });
    } catch (error) {
      return [];
    }
  }

  function getSeatsLeft(workshop) {
    if (!workshop) {
      return 0;
    }

    var confirmedQty = getStoredBookings().reduce(function (total, booking) {
      return booking.workshopId === workshop.id &&
        booking.status === 'confirmed'
        ? total + Number(booking.qty)
        : total;
    }, 0);

    return Math.max(0, workshop.capacity - workshop.seatsTaken - confirmedQty);
  }

  window.PIXORA = {
    showToast: showToast,
    getStoredBookings: getStoredBookings,
    getSeatsLeft: getSeatsLeft
  };

  /* -------------------------------------------------------
     Animasi reveal saat scroll
     ------------------------------------------------------- */
  function initReveal() {
    var elements = Array.prototype.slice.call(
      document.querySelectorAll('[data-reveal]')
    );

    if (elements.length === 0) {
      return;
    }

    var siblingCounts = new Map();

    elements.forEach(function (element) {
      var count = siblingCounts.get(element.parentElement) || 0;
      element.style.setProperty('--reveal-delay', Math.min(count, 3) * 70 + 'ms');
      siblingCounts.set(element.parentElement, count + 1);
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (element) {
        element.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px'
    });

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* -------------------------------------------------------
     FAQ accordion dengan jQuery lokal
     ------------------------------------------------------- */
  function initFaqFallback(list) {
    list.addEventListener('click', function (event) {
      var button = event.target.closest('.faq-question');

      if (!button) {
        return;
      }

      var item = button.closest('.faq-item');
      var answer = item.querySelector('.faq-answer');
      var willOpen = !item.classList.contains('is-open');

      list.querySelectorAll('.faq-item.is-open').forEach(function (other) {
        if (other === item) {
          return;
        }

        other.classList.remove('is-open');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').hidden = true;
      });

      item.classList.toggle('is-open', willOpen);
      button.setAttribute('aria-expanded', String(willOpen));
      answer.hidden = !willOpen;
    });
  }

  function initFaq() {
    var list = document.querySelector('.faq-list');

    if (!list) {
      return;
    }

    if (!window.jQuery) {
      initFaqFallback(list);
      return;
    }

    var $ = window.jQuery;
    var duration = prefersReducedMotion ? 0 : 300;

    $.fx.off = prefersReducedMotion;

    $(list).on('click', '.faq-question', function () {
      var $button = $(this);
      var $item = $button.closest('.faq-item');
      var $answer = $item.find('.faq-answer');
      var willOpen = !$item.hasClass('is-open');

      $item.siblings('.faq-item.is-open').each(function () {
        var $other = $(this);
        var $otherAnswer = $other.find('.faq-answer');

        $other.removeClass('is-open');
        $other.find('.faq-question').attr('aria-expanded', 'false');
        $otherAnswer.slideUp(duration, function () {
          $(this).attr('hidden', '').removeAttr('style');
        });
      });

      $item.toggleClass('is-open', willOpen);
      $button.attr('aria-expanded', String(willOpen));

      if (willOpen) {
        $answer.removeAttr('hidden').css('display', 'none');
      }

      $answer.stop(true, false).slideToggle(duration, function () {
        if (!willOpen) {
          $answer.attr('hidden', '');
        }

        $answer.removeAttr('style');
      });
    });
  }

  /* -------------------------------------------------------
     Featured workshops di Home
     ------------------------------------------------------- */
  function initFeaturedWorkshops() {
    var grid = document.getElementById('featured-workshops');

    if (!grid || typeof WORKSHOPS === 'undefined') {
      return;
    }

    var categories = typeof CATEGORIES !== 'undefined' ? CATEGORIES : [];
    var monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function categoryLabel(categoryId) {
      var category = categories.find(function (item) {
        return item.id === categoryId;
      });
      return category ? category.label : categoryId;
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

    var featured = WORKSHOPS.filter(function (workshop) {
      return workshop.featured;
    }).sort(function (a, b) {
      return a.date.localeCompare(b.date);
    });

    grid.textContent = '';

    featured.forEach(function (workshop) {
      var date = new Date(workshop.date + 'T00:00:00');
      var seatsLeft = getSeatsLeft(workshop);
      var card = createElement('article', 'work-card');
      var cover = createElement('div', 'work-cover ' + workshop.coverClass);
      if (workshop.cover) {
        cover.classList.add('has-art');
        var art = createElement('img', 'cover-art');
        art.src = workshop.cover;
        art.alt = workshop.coverAlt || (workshop.title + ' poster artwork — ' + workshop.tagline);
        art.width = 800; art.height = 600; art.loading = 'lazy'; art.decoding = 'async';
        art.addEventListener('error', function () {
          art.remove(); cover.classList.remove('has-art');
          var scrimEl = cover.querySelector('.cover-scrim'); if (scrimEl) scrimEl.remove();
        });
        cover.appendChild(art);
        cover.appendChild(createElement('span', 'cover-scrim'));
      }
      var kicker = createElement(
        'span',
        'cover-kicker',
        categoryLabel(workshop.category) + ' · Lab ' + String(workshop.lab).padStart(2, '0')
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
        var coverNoteEl = createElement('span', 'cover-note', workshop.coverNote);
        coverNoteEl.setAttribute('aria-hidden', 'true');
        cover.appendChild(coverNoteEl);
      }

      var city = workshop.location.split(',').pop().trim();
      var coverMeta = createElement(
        'span',
        'cover-meta',
        String(date.getDate()).padStart(2, '0') + ' ' + monthsShort[date.getMonth()] +
          ' ' + date.getFullYear() + ' · ' + city
      );
      coverMeta.setAttribute('aria-hidden', 'true');
      cover.appendChild(coverMeta);
      cover.appendChild(createElement('span', 'cover-shape'));
      card.appendChild(cover);

      var body = createElement('div', 'work-card__body');
      var meta = createElement('div', 'work-card__meta');
      meta.appendChild(createElement('span', 'work-card__no', 'No. ' + String(workshop.lab).padStart(2, '0')));
      meta.appendChild(createElement('span', 'tag', categoryLabel(workshop.category)));
      meta.appendChild(createElement(
        'span',
        'level level--' + workshop.level.toLowerCase(),
        workshop.level
      ));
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
      price.appendChild(createElement(
        'strong',
        '',
        'Rp ' + Number(workshop.price).toLocaleString('id-ID')
      ));
      foot.appendChild(price);

      var seatNote = createElement(
        'div',
        seatsLeft <= 8 ? 'seat-note seat-note--low' : 'seat-note'
      );
      seatNote.appendChild(createElement(
        'span',
        '',
        seatsLeft + (seatsLeft === 1 ? ' seat left' : ' seats left')
      ));

      var meter = createElement('span', 'seat-meter');
      meter.style.setProperty(
        '--fill',
        Math.round((seatsLeft / workshop.capacity) * 100) + '%'
      );
      meter.appendChild(createElement('span', ''));
      seatNote.appendChild(meter);
      foot.appendChild(seatNote);
      body.appendChild(foot);
      card.appendChild(body);

      var link = createElement('a', 'work-card__link');
      link.href = 'workshops.html?workshop=' + encodeURIComponent(workshop.id);
      link.appendChild(createElement(
        'span',
        'visually-hidden',
        'View details for ' + workshop.title
      ));
      card.appendChild(link);

      grid.appendChild(card);
    });
  }

  function makeElement(tagName, className, text) {
    var element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function initCountdown() {
    var titleEl = document.getElementById('hero-next-title');
    var dateEl = document.getElementById('hero-next-date');
    var countdownEl = document.getElementById('hero-countdown');

    if (!titleEl || !dateEl || !countdownEl || typeof WORKSHOPS === 'undefined') {
      return;
    }

    function workshopStart(workshop) {
      var startTime = String(workshop.time || '09:00').split('–')[0].split('-')[0].trim();
      return new Date(workshop.date + 'T' + startTime + ':00');
    }

    var ordered = WORKSHOPS.slice().sort(function (a, b) {
      return a.date.localeCompare(b.date);
    });
    var now = new Date();
    var next = ordered.find(function (workshop) {
      return workshopStart(workshop) > now;
    }) || null;
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    function updateCountdown() {
      if (!next) {
        titleEl.textContent = 'New season dates';
        dateEl.textContent = 'Coming soon';
        countdownEl.textContent = 'New labs are being planned';
        return;
      }

      var date = workshopStart(next);
      titleEl.textContent = next.title;
      dateEl.textContent = date.getDate() + ' ' + months[date.getMonth()] + ' ' + date.getFullYear();

      var diff = Math.max(0, date.getTime() - Date.now());
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var minutes = Math.floor((diff % 3600000) / 60000);
      countdownEl.textContent = diff > 0
        ? 'Starts in ' + days + 'd ' + hours + 'h ' + minutes + 'm'
        : 'Starting now';
    }

    updateCountdown();
    window.setInterval(updateCountdown, 30000);
  }

  function initShowcase() {
    var grid = document.getElementById('showcase-grid');

    if (!grid || typeof WORKSHOPS === 'undefined') {
      return;
    }

    var categories = typeof CATEGORIES !== 'undefined' ? CATEGORIES : [];
    var selectedIds = [
      'typography-playground',
      'editorial-layout',
      'brand-identity-lab',
      'digital-illustration',
      'social-media-sprint',
      'design-foundations'
    ];

    function categoryLabel(categoryId) {
      var category = categories.find(function (item) { return item.id === categoryId; });
      return category ? category.label : categoryId;
    }

    grid.textContent = '';

    selectedIds.forEach(function (workshopId) {
      var workshop = WORKSHOPS.find(function (item) { return item.id === workshopId; });
      if (!workshop || !workshop.example) return;

      var card = makeElement('article', 'showcase-card');
      var cover = makeElement('div', 'work-cover showcase-cover ' + workshop.example.coverClass);
      cover.setAttribute('aria-hidden', 'true');
      cover.appendChild(makeElement(
        'span',
        'cover-kicker',
        categoryLabel(workshop.category) + ' · Lab ' + String(workshop.lab).padStart(2, '0')
      ));
      var coverTitle = makeElement('span', 'cover-title');
      if (workshop.example.coverNote) coverTitle.className += ' cover-title--xl';
      coverTitle.innerHTML = workshop.example.coverTitle;
      cover.appendChild(coverTitle);
      if (workshop.example.coverNote) {
        cover.appendChild(makeElement('span', 'cover-note', workshop.example.coverNote));
      }
      cover.appendChild(makeElement('span', 'cover-meta', workshop.example.title));
      cover.appendChild(makeElement('span', 'cover-shape'));
      card.appendChild(cover);

      var body = makeElement('div', 'showcase-card__body');
      body.appendChild(makeElement('h3', '', workshop.example.title));
      body.appendChild(makeElement('p', '', workshop.example.description));
      var link = makeElement('a', 'text-link');
      link.href = 'workshops.html?workshop=' + encodeURIComponent(workshop.id);
      link.appendChild(document.createTextNode('View the workshop '));
      var arrow = makeElement('span', '', '→');
      arrow.setAttribute('aria-hidden', 'true');
      link.appendChild(arrow);
      body.appendChild(link);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function initCreativeFinder() {
    var form = document.getElementById('creative-finder');
    var resultEl = document.getElementById('finder-result');
    var errorEl = document.getElementById('finder-error');

    if (!form || !resultEl || typeof WORKSHOPS === 'undefined') {
      return;
    }

    function checkedValue(name) {
      var input = form.querySelector('input[name="' + name + '"]:checked');
      return input ? input.value : '';
    }

    function scoreWorkshop(workshop, answers) {
      var score = 0;
      var reasons = [];
      var haystack = [
        workshop.title,
        workshop.tagline,
        workshop.category,
        (workshop.tags || []).join(' '),
        (workshop.skills || []).join(' '),
        workshop.outcome || ''
      ].join(' ').toLowerCase();

      function add(points, reason) {
        if (points <= 0) return;
        score += points;
        if (reason && reasons.length < 3 && reasons.indexOf(reason) === -1) reasons.push(reason);
      }

      switch (answers.interest) {
        case 'typography':
          add(workshop.title.toLowerCase().includes('typography') ? 45 : 0, 'Matches your typography interest');
          add(haystack.includes('typography') ? 20 : 0, '');
          break;
        case 'branding':
          add(workshop.category === 'branding' ? 50 : 0, 'Built around brand identity');
          break;
        case 'illustration':
          add(workshop.category === 'illustration' ? 50 : 0, 'Focused on illustration and shapes');
          break;
        case 'editorial':
          add(workshop.category === 'editorial' ? 50 : 0, 'Focused on editorial layouts');
          break;
        case 'motion':
          add(workshop.category === 'motion' ? 40 : 0, 'Uses motion and timing');
          add(haystack.includes('color') ? 20 : 0, 'Treats color as a moving element');
          break;
        case 'photo':
          add(haystack.includes('photo manipulation') ? 55 : 0, 'Starts from photographs and recombines them');
          add(workshop.category === 'digital' ? 15 : 0, '');
          break;
        case 'social':
          add(haystack.includes('social') || haystack.includes('campaign') ? 45 : 0, 'Built for campaign visuals');
          add(workshop.category === 'digital' ? 15 : 0, '');
          break;
        case 'portfolio':
          add(haystack.includes('portfolio') ? 55 : 0, 'Turns existing work into portfolio material');
          break;
      }

      if (answers.level === 'beginner') {
        add(workshop.level.toLowerCase() === 'beginner' ? 30 : 5, workshop.level.toLowerCase() === 'beginner' ? 'Made for your current level' : '');
      } else if (answers.level === 'intermediate') {
        add(workshop.level.toLowerCase() === 'intermediate' ? 30 : 12, workshop.level.toLowerCase() === 'intermediate' ? 'A good stretch from where you are now' : '');
      } else {
        add(15, '');
      }

      if (answers.goal === 'finished') {
        add(22, 'Leaves you with a finished piece');
      } else if (answers.goal === 'portfolio') {
        add(haystack.includes('portfolio') || haystack.includes('case study') ? 35 : 8, 'Helps you present work more clearly');
      } else if (answers.goal === 'tool') {
        add(18, 'Builds a reusable way of working');
      } else if (answers.goal === 'style') {
        add(haystack.includes('style') || haystack.includes('point of view') || haystack.includes('visual language') ? 30 : 12, 'Helps sharpen a visual point of view');
      }

      if (workshop.featured) score += 4;
      score += Number(workshop.rating) || 0;

      var seatsLeft = getSeatsLeft(workshop);
      if (seatsLeft === 0) score -= 1000;
      else if (seatsLeft <= 5) score -= 3;

      return { workshop: workshop, score: score, reasons: reasons, seatsLeft: seatsLeft };
    }

    function renderResults(ranked) {
      resultEl.textContent = '';
      resultEl.hidden = false;

      var top = ranked[0];

      var eyebrow = makeElement('p', 'eyebrow');
      var dot = makeElement('span', 'eyebrow-dot');
      dot.setAttribute('aria-hidden', 'true');
      eyebrow.appendChild(dot);
      eyebrow.appendChild(document.createTextNode('Your match'));
      resultEl.appendChild(eyebrow);

      var card = makeElement('article', 'finder-card');
      var cover = makeElement('div', 'work-cover finder-cover ' + top.workshop.coverClass);
      cover.setAttribute('aria-hidden', 'true');
      if (top.workshop.cover) {
        cover.classList.add('has-art');
        var finderArt = makeElement('img', 'cover-art');
        finderArt.src = top.workshop.cover;
        finderArt.alt = '';
        finderArt.width = 800; finderArt.height = 600; finderArt.loading = 'lazy'; finderArt.decoding = 'async';
        finderArt.addEventListener('error', function () {
          finderArt.remove(); cover.classList.remove('has-art');
          var finderScrim = cover.querySelector('.cover-scrim'); if (finderScrim) finderScrim.remove();
        });
        cover.appendChild(finderArt);
        cover.appendChild(makeElement('span', 'cover-scrim'));
      }
      var coverTitle = makeElement('span', 'cover-title');
      coverTitle.innerHTML = top.workshop.coverTitle;
      cover.appendChild(coverTitle);
      cover.appendChild(makeElement('span', 'cover-shape'));
      card.appendChild(cover);

      var body = makeElement('div', 'finder-card__body');
      body.appendChild(makeElement('h3', '', top.workshop.title));
      body.appendChild(makeElement('p', 'finder-card__outcome', top.workshop.outcome));
      var reasons = makeElement('ul', 'finder-reasons');
      top.reasons.forEach(function (reason) {
        reasons.appendChild(makeElement('li', '', reason));
      });
      body.appendChild(reasons);

      var actions = makeElement('div', 'finder-card__actions');
      var detailsLink = makeElement('a', 'btn btn--primary btn--sm', 'View details');
      detailsLink.href = 'workshops.html?workshop=' + encodeURIComponent(top.workshop.id);
      actions.appendChild(detailsLink);

      if (top.seatsLeft > 0) {
        var reserveLink = makeElement('a', 'btn btn--ghost btn--sm', 'Reserve a seat');
        reserveLink.href = 'registration.html?workshop=' + encodeURIComponent(top.workshop.id);
        actions.appendChild(reserveLink);
      } else {
        actions.appendChild(makeElement('span', 'status status--cancelled', 'Sold out'));
      }

      body.appendChild(actions);
      card.appendChild(body);
      resultEl.appendChild(card);

      if (ranked[1]) {
        var also = makeElement(
          'p',
          'finder-also',
          'Also consider: ' + ranked[1].workshop.title + ' — ' + ranked[1].workshop.tagline
        );
        resultEl.appendChild(also);
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var answers = {
        interest: checkedValue('finder-interest'),
        level: checkedValue('finder-level'),
        goal: checkedValue('finder-goal')
      };

      if (!answers.interest || !answers.level || !answers.goal) {
        errorEl.textContent = 'Choose an interest, your level, and a goal so we can match you.';
        errorEl.hidden = false;
        resultEl.hidden = true;
        resultEl.textContent = '';
        var firstMissing = form.querySelector('input[name="finder-interest"], input[name="finder-level"], input[name="finder-goal"]');
        if (firstMissing) firstMissing.focus();
        return;
      }

      errorEl.hidden = true;
      errorEl.textContent = '';

      var ranked = WORKSHOPS.map(function (workshop) {
        return scoreWorkshop(workshop, answers);
      }).sort(function (a, b) {
        return b.score - a.score || a.workshop.date.localeCompare(b.workshop.date);
      });

      renderResults(ranked);
      resultEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });

    form.addEventListener('reset', function () {
      window.setTimeout(function () {
        resultEl.hidden = true;
        resultEl.textContent = '';
        errorEl.hidden = true;
        errorEl.textContent = '';
      }, 0);
    });
  }

  var JOURNAL_ARTICLES = [
    {
      id: 'typography-changes-everything',
      category: 'Typography',
      minutes: '4 min read',
      title: 'Why Typography Changes Everything',
      dek: 'Type is not the decoration after the design. It is often the design.',
      body: [
        'Change the typeface on a poster and you change its voice before anyone reads a word. A tight, heavy grotesque can feel like a shout; a light serif with generous spacing can feel like a confession. Typography carries tone, era, and attitude in the same way a photograph carries light.',
        'It also does the quiet structural work. Size, weight, line height, and spacing tell readers what to notice first, what belongs together, and where to rest. When those cues are messy, even good content feels harder to trust. When they are clear, a page can be interesting without becoming loud.',
        'Start by choosing one job for each text layer: headline, support, caption, or label. Limit the voices, set a consistent scale, and test the result from a distance. In Type Playground, that distance test is where most weak posters suddenly reveal their real hierarchy.'
      ]
    },
    {
      id: 'five-design-principles',
      category: 'Design Basics',
      minutes: '5 min read',
      title: '5 Design Principles Every Beginner Should Know',
      dek: 'Contrast, alignment, repetition, proximity, and hierarchy turn random elements into a system.',
      body: [
        'Contrast makes relationships visible. Elements that are meant to differ should differ clearly in size, weight, color, or position; elements that look almost the same create doubt. Alignment gives those differences a place to live, so the eye can travel without hunting for the next anchor.',
        'Repetition is how a layout becomes recognizable. Repeating a spacing unit, type style, color role, or crop shape creates rhythm and helps people learn the system quickly. Proximity completes the logic: related things should sit together, while unrelated content needs breathing room.',
        'Hierarchy is the sum of those decisions. It answers, in order, what this is, why it matters, and what to do next. Before adding decoration, ask whether a stranger can answer those three questions in five seconds. If not, strengthen contrast and grouping before touching style.'
      ]
    },
    {
      id: 'first-design-portfolio',
      category: 'Career & Portfolio',
      minutes: '5 min read',
      title: 'How to Build Your First Design Portfolio',
      dek: 'A portfolio is not a folder of everything you made. It is an edited argument about how you think.',
      body: [
        'Begin by choosing fewer projects and giving each one more context. A strong first portfolio can contain three focused case studies rather than twenty disconnected images. For every project, show the brief, the messy middle, the decision that changed the direction, and the final piece in use.',
        'Sequence matters because viewers read what they see first as a promise. Open with work that represents where you want to go, place a process-heavy project in the middle, and end with something memorable. Captions should explain the problem and your role, not merely list the software.',
        'In The Creative Portfolio, participants edit existing work down to a coherent selection and practise a three-minute explanation. That constraint is useful: if a project cannot be understood quickly, it usually needs clearer sequencing or a shorter caption.'
      ]
    },
    {
      id: 'finding-visual-style',
      category: 'Style & Process',
      minutes: '4 min read',
      title: 'Finding Your Own Visual Style',
      dek: 'Style is not a filter you copy. It is the pattern left by the choices you repeat.',
      body: [
        'Many designers start by collecting references from people much further along. That is useful material, but copying a surface style rarely produces a durable voice. Look instead for the decisions underneath: how someone crops, spaces, draws, writes, or leaves things unfinished.',
        'Build a small set of repeatable constraints: two typefaces, a limited palette, a favourite grid, a way of making marks. Constraints are not creative cages; they make choices visible. When every project starts from a different system, nothing accumulates into recognition.',
        'After several pieces, review them side by side and name what keeps returning. That pattern is the beginning of style. Keep the useful habits, retire the accidental ones, and let the next brief test whether the system can bend without breaking.'
      ]
    },
    {
      id: 'art-of-choosing-colors',
      category: 'Color Theory',
      minutes: '5 min read',
      title: 'The Art of Choosing Colors',
      dek: 'Good palettes are not just harmonious. They assign roles, create focus, and remain readable.',
      body: [
        'A palette works best when each color has a job. One color can carry the background, another the main action, a third the accent, and neutrals can hold the structure together. If every color wants equal attention, the composition becomes negotiation rather than direction.',
        'Harmony systems such as analogous, complementary, or split-complementary schemes are starting points, not guarantees. Test the palette in grayscale to check value contrast, then in the real layout at phone size. Beautiful swatches can still fail when text, imagery, and buttons compete.',
        'In Color in Motion, participants build a palette from mood and reference, then animate the transitions. Movement exposes weaknesses quickly: a color that looked calm as a swatch may feel aggressive when it flashes, pulses, or sits beside its complement.'
      ]
    }
  ];

  function initJournal() {
    var grid = document.getElementById('journal-grid');
    var dialog = document.getElementById('journal-dialog');

    if (!grid || !dialog) {
      return;
    }

    var closeButton = document.getElementById('journal-close');
    var categoryEl = document.getElementById('journal-article-category');
    var titleEl = document.getElementById('journal-article-title');
    var dekEl = document.getElementById('journal-article-dek');
    var bodyEl = document.getElementById('journal-article-body');
    var lastTrigger = null;

    grid.textContent = '';

    JOURNAL_ARTICLES.forEach(function (article, index) {
      var card = makeElement('button', 'journal-card', '');
      card.type = 'button';
      card.dataset.articleId = article.id;
      card.setAttribute('aria-haspopup', 'dialog');

      var meta = makeElement('span', 'journal-card__meta', article.category + ' · ' + article.minutes);
      var title = makeElement('span', 'journal-card__title', article.title);
      var dek = makeElement('span', 'journal-card__dek', article.dek);
      var read = makeElement('span', 'journal-card__read', 'Read article →');
      card.appendChild(makeElement('span', 'journal-card__index', String(index + 1).padStart(2, '0')));
      card.appendChild(meta);
      card.appendChild(title);
      card.appendChild(dek);
      card.appendChild(read);
      grid.appendChild(card);
    });

    function openArticle(articleId, trigger) {
      var article = JOURNAL_ARTICLES.find(function (item) { return item.id === articleId; });
      if (!article) return;

      lastTrigger = trigger || null;
      categoryEl.textContent = article.category + ' · ' + article.minutes;
      titleEl.textContent = article.title;
      dekEl.textContent = article.dek;
      bodyEl.textContent = '';
      article.body.forEach(function (paragraph) {
        bodyEl.appendChild(makeElement('p', '', paragraph));
      });

      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
      closeButton.focus({ preventScroll: true });
    }

    grid.addEventListener('click', function (event) {
      var card = event.target.closest('[data-article-id]');
      if (card) openArticle(card.dataset.articleId, card);
    });

    closeButton.addEventListener('click', function () {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
    });

    dialog.addEventListener('close', function () {
      if (lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus({ preventScroll: true });
      }
      lastTrigger = null;
    });
  }

  initNav();
  ensureToast();
  initFeaturedWorkshops();
  initShowcase();
  initCountdown();
  initCreativeFinder();
  initJournal();
  initReveal();
  initFaq();

  document.querySelectorAll('[data-nav-wishlist-count]').forEach(function(el){try{var ids=JSON.parse(localStorage.getItem('pixora.wishlist.v1')||'[]');el.textContent=String(Array.isArray(ids)?ids.length:0);}catch(e){el.textContent='0';}});
  var year = document.querySelector('[data-year]');

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
