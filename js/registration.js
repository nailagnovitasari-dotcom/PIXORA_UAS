/* =========================================================
   PIXORA — js/registration.js
   ---------------------------------------------------------
   Tahap 6–8: deep link pendaftaran, form pendaftaran,
   pemilihan workshop dan tiket, jumlah peserta, validasi,
   ringkasan harga otomatis, konfirmasi, penyimpanan
   booking demo, riwayat, pembatalan, dan hapus semua.

   Semua data booking hanya berada di LocalStorage browser.
   Tidak ada pembayaran nyata yang diproses.
   ========================================================= */

(function () {
  'use strict';

  if (typeof WORKSHOPS === 'undefined' || typeof TICKETS === 'undefined' ||
      typeof STORAGE_KEYS === 'undefined' || typeof BOOKING_STATUS === 'undefined') {
    return;
  }

  var createBookingFn = typeof createBooking === 'function'
    ? createBooking
    : (window.PIXORA_DATA ? window.PIXORA_DATA.createBooking : null);

  if (typeof createBookingFn !== 'function') {
    return;
  }

  var form = document.getElementById('registration-form');
  var fullNameInput = document.getElementById('full-name');
  var emailInput = document.getElementById('email');
  var phoneInput = document.getElementById('phone');
  var cityInput = document.getElementById('city');
  var experienceSelect = document.getElementById('experience');
  var notesInput = document.getElementById('notes');
  var workshopSelect = document.getElementById('workshop-select');
  var ticketFieldset = document.getElementById('ticket-fieldset');
  var ticketGrid = document.getElementById('ticket-grid');
  var qtyRow = document.getElementById('qty-row');
  var qtyHint = document.getElementById('qty-hint');
  var qtyMinusBtn = document.getElementById('qty-minus');
  var qtyPlusBtn = document.getElementById('qty-plus');
  var seatCountEl = document.getElementById('seat-count');
  var termsRow = document.getElementById('terms-row');
  var termsInput = document.getElementById('terms');
  var confirmButton = document.getElementById('confirm-booking');
  var formErrors = document.getElementById('form-errors');

  var summaryMini = document.getElementById('summary-mini');
  var summaryTitle = document.getElementById('summary-title');
  var summaryMeta = document.getElementById('summary-meta');
  var summaryMentor = document.getElementById('summary-mentor');
  var summaryTicket = document.getElementById('summary-ticket');
  var summarySeats = document.getElementById('summary-seats');
  var summaryUnit = document.getElementById('summary-unit');
  var summarySubtotal = document.getElementById('summary-subtotal');
  var summaryTotal = document.getElementById('summary-total');
  var summaryNote = document.getElementById('summary-note');

  var confirmationDialog = document.getElementById('booking-confirmation');
  var confirmationCloseBtn = document.getElementById('booking-confirmation-close');
  var confirmParticipantName = document.getElementById('confirm-participant-name');
  var confirmParticipantContact = document.getElementById('confirm-participant-contact');
  var confirmParticipantExperience = document.getElementById('confirm-participant-experience');
  var confirmNotesRow = document.getElementById('confirm-notes-row');
  var confirmParticipantNotes = document.getElementById('confirm-participant-notes');
  var confirmWorkshopTitle = document.getElementById('confirm-workshop-title');
  var confirmWorkshopMeta = document.getElementById('confirm-workshop-meta');
  var confirmTicketMeta = document.getElementById('confirm-ticket-meta');
  var confirmTotal = document.getElementById('confirm-total');
  var saveError = document.getElementById('booking-save-error');
  var keepEditingBtn = document.getElementById('cancel-save-booking');
  var saveBookingBtn = document.getElementById('save-booking');

  var successDialog = document.getElementById('booking-success');
  var successCloseBtn = successDialog ? successDialog.querySelector('.modal__close') : null;
  var successCode = document.getElementById('success-code');
  var successWorkshopTitle = document.getElementById('success-workshop-title');
  var successWorkshopMeta = document.getElementById('success-workshop-meta');
  var successTicketMeta = document.getElementById('success-ticket-meta');
  var successTotal = document.getElementById('success-total');
  var viewBookingsBtn = document.getElementById('view-bookings');
  var printBookingBtn = document.getElementById('print-booking');
  var printSummaryEl = document.getElementById('print-summary');
  var bookAnotherBtn = document.getElementById('book-another');
  var historyTitle = document.getElementById('history-title');

  var historyTabs = document.getElementById('history-tabs');
  var historyTabButtons = historyTabs
    ? Array.prototype.slice.call(historyTabs.querySelectorAll('[data-history-filter]'))
    : [];
  var historyCountAll = document.getElementById('history-count-all');
  var historyCountConfirmed = document.getElementById('history-count-confirmed');
  var historyCountCancelled = document.getElementById('history-count-cancelled');
  var clearAllBtn = document.getElementById('clear-all-bookings');
  var clearConfirmation = document.getElementById('clear-confirmation');
  var cancelClearBtn = document.getElementById('cancel-clear-all');
  var confirmClearBtn = document.getElementById('confirm-clear-all');
  var historyStorageError = document.getElementById('history-storage-error');
  var historyList = document.getElementById('history-list');

  var cancelDialog = document.getElementById('cancel-booking');
  var cancelBookingTitle = document.getElementById('cancel-booking-title');
  var cancelBookingCode = document.getElementById('cancel-booking-code');
  var cancelBookingMeta = document.getElementById('cancel-booking-meta');
  var cancelBookingError = document.getElementById('cancel-booking-error');
  var keepBookingBtn = document.getElementById('keep-booking');
  var confirmCancelBtn = document.getElementById('confirm-cancel');

  var requiredElements = [
    form, fullNameInput, emailInput, phoneInput, cityInput, experienceSelect,
    notesInput, workshopSelect, ticketFieldset, ticketGrid, qtyRow, qtyHint,
    qtyMinusBtn, qtyPlusBtn, seatCountEl, termsRow, termsInput, confirmButton,
    formErrors, summaryMini, summaryTitle, summaryMeta, summaryMentor,
    summaryTicket, summarySeats, summaryUnit, summarySubtotal, summaryTotal,
    summaryNote, confirmationDialog, confirmationCloseBtn,
    confirmParticipantName, confirmParticipantContact,
    confirmParticipantExperience, confirmNotesRow, confirmParticipantNotes,
    confirmWorkshopTitle, confirmWorkshopMeta, confirmTicketMeta, confirmTotal,
    saveError, keepEditingBtn, saveBookingBtn, successDialog, successCloseBtn,
    successCode, successWorkshopTitle, successWorkshopMeta, successTicketMeta,
    successTotal, viewBookingsBtn, printBookingBtn, printSummaryEl, bookAnotherBtn, historyTitle, historyTabs,
    historyCountAll, historyCountConfirmed, historyCountCancelled,
    clearAllBtn, clearConfirmation, cancelClearBtn, confirmClearBtn,
    historyStorageError, historyList, cancelDialog, cancelBookingTitle,
    cancelBookingCode, cancelBookingMeta, cancelBookingError,
    keepBookingBtn, confirmCancelBtn
  ];

  if (requiredElements.some(function (element) { return !element; })) {
    return;
  }

  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  var WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MAX_SEATS = 5;
  var DEFAULT_QTY = 2;
  var DEFAULT_TICKET_ID = 'pro';

  var state = {
    qty: DEFAULT_QTY,
    ticketId: DEFAULT_TICKET_ID,
    workshopId: ''
  };

  var touched = {};
  var initialWorkshopId = '';
  var isSubmitting = false;
  var isSaving = false;
  var pendingDraft = null;
  var suppressConfirmationCloseFocus = false;
  var successFocusTarget = null;
  var historyFilter = 'all';
  var pendingCancelBookingId = null;
  var cancelTrigger = null;
  var cancelDialogFocusTarget = null;
  var isCancelling = false;
  var storageRepairNotice = false;
  var savedBookingCodeForToast = null;
  var cancelledBookingForToast = null;
  var lastSavedBooking = null;

  var rupiahFormatter = typeof Intl !== 'undefined'
    ? new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
      })
    : null;

  /* -------------------------------------------------------
     Penyimpanan booking demo
     ------------------------------------------------------- */
  function isPlainObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
  }

  function isValidDateTimeString(value) {
    return isNonEmptyString(value) && !Number.isNaN(Date.parse(value));
  }

  function isValidWorkshopDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    var parts = value.split('-').map(Number);
    var date = new Date(parts[0], parts[1] - 1, parts[2]);

    return date.getFullYear() === parts[0] &&
      date.getMonth() === parts[1] - 1 &&
      date.getDate() === parts[2];
  }

  function sanitizeBooking(raw) {
    if (!isPlainObject(raw) || !isPlainObject(raw.participant)) {
      return null;
    }

    var status = raw.status;
    var qty = Number(raw.qty);
    var unitPrice = Number(raw.unitPrice);
    var participant = raw.participant;

    if (status !== BOOKING_STATUS.confirmed && status !== BOOKING_STATUS.cancelled) {
      return null;
    }

    if (!isNonEmptyString(raw.id) || !isNonEmptyString(raw.workshopId) ||
        !isNonEmptyString(raw.workshopTitle) || !isValidWorkshopDate(raw.workshopDate) ||
        !isNonEmptyString(raw.workshopTime) || !isNonEmptyString(raw.mentor) ||
        !isNonEmptyString(raw.ticketId) || !isNonEmptyString(raw.ticketName) ||
        !isValidDateTimeString(raw.createdAt) ||
        !Number.isInteger(qty) || qty < 1 || qty > 5 ||
        !Number.isFinite(unitPrice) || unitPrice < 0 ||
        !isNonEmptyString(participant.fullName) ||
        !isNonEmptyString(participant.email) ||
        !isNonEmptyString(participant.phone) ||
        !isNonEmptyString(participant.city) ||
        !isNonEmptyString(participant.experience) ||
        (participant.notes !== undefined && typeof participant.notes !== 'string')) {
      return null;
    }

    var cancelledAt = null;

    if (status === BOOKING_STATUS.cancelled && isValidDateTimeString(raw.cancelledAt)) {
      cancelledAt = new Date(raw.cancelledAt).toISOString();
    }

    return {
      id: String(raw.id).trim(),
      createdAt: new Date(raw.createdAt).toISOString(),
      status: status,
      cancelledAt: cancelledAt,
      workshopId: String(raw.workshopId).trim(),
      workshopTitle: String(raw.workshopTitle),
      workshopDate: String(raw.workshopDate),
      workshopTime: String(raw.workshopTime),
      duration: typeof raw.duration === 'string' ? raw.duration : '',
      location: typeof raw.location === 'string' && raw.location ? raw.location : 'PIXORA Studio, Yogyakarta',
      mode: typeof raw.mode === 'string' && raw.mode ? raw.mode : 'On-site',
      coverClass: typeof raw.coverClass === 'string' ? raw.coverClass : '',
      mentor: String(raw.mentor),
      ticketId: String(raw.ticketId).trim(),
      ticketName: String(raw.ticketName),
      unitPrice: unitPrice,
      qty: qty,
      total: unitPrice * qty,
      participant: {
        fullName: String(participant.fullName),
        email: String(participant.email),
        phone: String(participant.phone),
        city: String(participant.city),
        experience: String(participant.experience),
        notes: participant.notes === undefined ? '' : String(participant.notes)
      }
    };
  }

  var Storage = {
    read: function () {
      var raw = null;

      try {
        raw = window.localStorage.getItem(STORAGE_KEYS.bookings);
      } catch (error) {
        return [];
      }

      if (!raw) {
        return [];
      }

      var parsed = null;

      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        storageRepairNotice = true;
        try {
          this.write([]);
        } catch (writeError) {
          /* Halaman tetap berjalan meskipun storage tidak dapat ditulis. */
        }
        return [];
      }

      if (!Array.isArray(parsed)) {
        storageRepairNotice = true;
        try {
          this.write([]);
        } catch (error) {
          /* Halaman tetap berjalan meskipun storage tidak dapat ditulis. */
        }
        return [];
      }

      var sanitized = [];
      var seenIds = {};

      parsed.forEach(function (item) {
        var booking = sanitizeBooking(item);

        if (booking && !seenIds[booking.id]) {
          seenIds[booking.id] = true;
          sanitized.push(booking);
        }
      });

      if (sanitized.length !== parsed.length) {
        storageRepairNotice = true;
        try {
          this.write(sanitized);
        } catch (error) {
          /* Data tidak valid tetap diabaikan pada pembacaan berikutnya. */
        }
      }

      return sanitized;
    },

    write: function (bookings) {
      window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    },

    add: function (booking) {
      var sanitized = sanitizeBooking(booking);

      if (!sanitized) {
        throw new Error('Invalid booking data.');
      }

      var bookings = this.read();
      bookings.unshift(sanitized);
      this.write(bookings);
      return bookings;
    },

    update: function (bookingId, changes) {
      var updated = null;
      var bookings = this.read().map(function (booking) {
        if (booking.id !== bookingId) {
          return booking;
        }

        updated = sanitizeBooking(Object.assign({}, booking, changes));
        return updated || booking;
      });

      if (updated) {
        this.write(bookings);
      }

      return updated;
    },

    clear: function () {
      window.localStorage.removeItem(STORAGE_KEYS.bookings);
    }
  };

  /* -------------------------------------------------------
     Helper umum
     ------------------------------------------------------- */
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

  function normalizeSpaces(value) {
    return String(value || '').trim().replace(/\s+/g, ' ');
  }

  function normalizePhone(value) {
    return String(value || '').replace(/[\s-]/g, '').trim();
  }

  function formatRupiah(value) {
    var text = rupiahFormatter
      ? rupiahFormatter.format(Number(value) || 0)
      : 'Rp ' + (Number(value) || 0).toLocaleString('id-ID');

    return text.replace(/\u00a0/g, ' ');
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function parseDate(isoDate) {
    return new Date(isoDate + 'T00:00:00');
  }

  function formatDateLong(isoDate) {
    var date = parseDate(isoDate);
    return WEEKDAYS_SHORT[date.getDay()] + ', ' + date.getDate() + ' ' +
      MONTHS_LONG[date.getMonth()] + ' ' + date.getFullYear();
  }

  function formatBookingDateTime(value) {
    var date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return date.getDate() + ' ' + MONTHS_LONG[date.getMonth()] + ' ' + date.getFullYear() +
      ' · ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function getWorkshopById(workshopId) {
    return WORKSHOPS.find(function (workshop) {
      return workshop.id === workshopId;
    }) || null;
  }

  function getTicketById(ticketId) {
    return TICKETS.find(function (ticket) {
      return ticket.id === ticketId;
    }) || null;
  }

  function getConfirmedSeats(workshopId) {
    var total = 0;

    Storage.read().forEach(function (booking) {
      if (booking && booking.workshopId === workshopId &&
          booking.status === BOOKING_STATUS.confirmed) {
        total += Number(booking.qty) || 0;
      }
    });

    return total;
  }

  function getSeatsLeft(workshop) {
    if (!workshop) {
      return 0;
    }

    return Math.max(
      0,
      workshop.capacity - workshop.seatsTaken - getConfirmedSeats(workshop.id)
    );
  }

  function getMaxSeats(workshop) {
    return workshop ? Math.min(MAX_SEATS, getSeatsLeft(workshop)) : 0;
  }

  function getSelectedWorkshop() {
    return getWorkshopById(workshopSelect.value || state.workshopId);
  }

  function getSelectedTicketInput() {
    return ticketGrid.querySelector('input[name="ticket"]:checked');
  }

  function getSelectedTicket() {
    var input = getSelectedTicketInput();
    return input ? getTicketById(input.value) : null;
  }

  function calcTotals(workshop, ticket, qty) {
    var unitPrice = workshop && ticket ? workshop.price + ticket.priceOffset : 0;
    var quantity = Number(qty) || 0;
    var subtotal = unitPrice * quantity;

    return {
      unitPrice: unitPrice,
      subtotal: subtotal,
      total: subtotal,
      qty: quantity,
      seatsLeft: getSeatsLeft(workshop)
    };
  }

  function showDialog(dialog) {
    if (!dialog || dialog.open) {
      return;
    }

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog) {
    if (!dialog || !dialog.open) {
      return;
    }

    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  function showToast(message) {
    if (window.PIXORA && typeof window.PIXORA.showToast === 'function') {
      window.PIXORA.showToast(message);
    }
  }

  /* -------------------------------------------------------
     Render workshop, tiket, jumlah, dan ringkasan
     ------------------------------------------------------- */
  function populateWorkshopSelect(preferredId) {
    var ordered = WORKSHOPS.slice().sort(function (a, b) {
      return a.date.localeCompare(b.date);
    });
    var groups = [];
    var groupMap = {};

    workshopSelect.textContent = '';

    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choose a workshop';
    placeholder.disabled = true;
    placeholder.hidden = true;
    workshopSelect.appendChild(placeholder);

    ordered.forEach(function (workshop) {
      var date = parseDate(workshop.date);
      var key = date.getFullYear() + '-' + date.getMonth();

      if (!groupMap[key]) {
        groupMap[key] = {
          label: MONTHS_LONG[date.getMonth()] + ' ' + date.getFullYear(),
          workshops: []
        };
        groups.push(groupMap[key]);
      }

      groupMap[key].workshops.push(workshop);
    });

    groups.forEach(function (group) {
      var optgroup = document.createElement('optgroup');
      optgroup.label = group.label;

      group.workshops.forEach(function (workshop) {
        var option = document.createElement('option');
        var seatsLeft = getSeatsLeft(workshop);
        option.value = workshop.id;
        option.textContent = workshop.title + ' · Rp' + Math.round(workshop.price / 1000) + 'K' +
          (seatsLeft === 0 ? ' · Sold out' : '');
        option.disabled = seatsLeft === 0;
        optgroup.appendChild(option);
      });

      workshopSelect.appendChild(optgroup);
    });

    var preferred = getWorkshopById(preferredId);
    var chosen = '';

    if (preferred && getSeatsLeft(preferred) > 0) {
      chosen = preferred.id;
    } else {
      var firstAvailable = ordered.find(function (workshop) {
        return getSeatsLeft(workshop) > 0;
      });
      chosen = firstAvailable ? firstAvailable.id : '';
    }

    workshopSelect.value = chosen;
    state.workshopId = chosen;
    return chosen;
  }

  function renderTicketOptions() {
    var workshop = getSelectedWorkshop();
    var basePrice = workshop ? workshop.price : 0;

    ticketGrid.textContent = '';

    TICKETS.forEach(function (ticket) {
      var label = createElement('label', 'ticket-option');

      if (ticket.id === DEFAULT_TICKET_ID) {
        label.appendChild(createElement('span', 'ticket-flag', 'Most picked'));
      }

      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'ticket';
      input.value = ticket.id;
      input.required = true;
      input.checked = ticket.id === state.ticketId;
      label.appendChild(input);

      var head = createElement('span', 'ticket-option__head');
      head.appendChild(createElement('span', 'ticket-name', ticket.name));
      head.appendChild(createElement(
        'span',
        'ticket-price',
        formatRupiah(basePrice + ticket.priceOffset)
      ));
      label.appendChild(head);

      label.appendChild(createElement('span', 'ticket-tagline', ticket.tagline));

      var perks = createElement('span', 'ticket-perks');
      ticket.perks.forEach(function (perk) {
        perks.appendChild(createElement('span', 'ticket-perk', perk));
      });
      label.appendChild(perks);
      label.appendChild(createElement('span', 'ticket-radio'));

      ticketGrid.appendChild(label);
    });

    var checked = getSelectedTicketInput();

    if (checked) {
      state.ticketId = checked.value;
    } else if (!getTicketById(state.ticketId)) {
      state.ticketId = DEFAULT_TICKET_ID;
    }
  }

  function renderQtyControls() {
    var workshop = getSelectedWorkshop();
    var seatsLeft = getSeatsLeft(workshop);
    var maxSeats = getMaxSeats(workshop);

    seatCountEl.textContent = String(state.qty);
    qtyHint.textContent = workshop
      ? 'Maximum ' + MAX_SEATS + ' seats per booking · ' + seatsLeft +
        (seatsLeft === 1 ? ' seat available' : ' seats available')
      : 'Maximum ' + MAX_SEATS + ' seats per booking · Choose a workshop first';

    qtyMinusBtn.disabled = !workshop || seatsLeft === 0 || state.qty <= 1;
    qtyPlusBtn.disabled = !workshop || seatsLeft === 0 || state.qty >= maxSeats;
  }

  function clampQty(showSeatError) {
    var workshop = getSelectedWorkshop();

    if (!workshop) {
      state.qty = 0;
      return false;
    }

    var maxSeats = getMaxSeats(workshop);
    var previousQty = state.qty;
    var clamped = false;

    if (maxSeats === 0) {
      state.qty = 0;
      clamped = previousQty !== 0;
    } else {
      if (!Number.isInteger(state.qty) || state.qty < 1) {
        state.qty = 1;
        clamped = true;
      }

      if (state.qty > maxSeats) {
        state.qty = maxSeats;
        clamped = true;
      }
    }

    if (clamped && showSeatError && workshop) {
      setFieldError(
        'seats',
        'Only ' + getSeatsLeft(workshop) + (getSeatsLeft(workshop) === 1 ? ' seat' : ' seats') +
          ' left for this session.'
      );
    } else if (!clamped) {
      clearFieldError('seats');
    }

    return clamped;
  }

  function updateSummary() {
    var workshop = getSelectedWorkshop();
    var ticket = getSelectedTicket();
    var totals = calcTotals(workshop, ticket, state.qty);

    if (workshop) {
      summaryMini.className = 'summary-mini ' + workshop.coverClass;
      summaryMini.textContent = pad2(workshop.lab);
      summaryTitle.textContent = workshop.title;
      summaryMeta.textContent = formatDateLong(workshop.date) + ' · ' +
        workshop.time + ' WIB';
      summaryMentor.textContent = 'With ' + workshop.mentor.name;
    } else {
      summaryMini.className = 'summary-mini';
      summaryMini.textContent = '—';
      summaryTitle.textContent = 'Choose a workshop';
      summaryMeta.textContent = 'Select a workshop to see the schedule.';
      summaryMentor.textContent = 'Mentor will appear here.';
    }

    summaryTicket.textContent = ticket ? ticket.name : 'Not selected';
    summarySeats.textContent = String(state.qty);
    summaryUnit.textContent = formatRupiah(totals.unitPrice);
    summarySubtotal.textContent = formatRupiah(totals.subtotal);
    summaryTotal.textContent = formatRupiah(totals.total);

    if (!workshop) {
      summaryNote.textContent = 'Choose an available workshop to continue.';
    } else if (totals.seatsLeft === 0) {
      summaryNote.textContent = 'This session is sold out.';
    } else {
      var remaining = Math.max(0, totals.seatsLeft - totals.qty);
      summaryNote.textContent = remaining +
        (remaining === 1 ? ' seat will' : ' seats will') +
        ' remain after this booking.' +
        (totals.seatsLeft <= 5 ? ' Almost full.' : '') +
        ' Your seat is held only after confirmation.';
    }
  }

  function renderBookingControls() {
    clampQty(false);
    renderTicketOptions();
    renderQtyControls();
    updateSummary();
  }

  /* -------------------------------------------------------
     Validasi
     ------------------------------------------------------- */
  var fieldElements = {
    fullName: { input: fullNameInput, error: document.getElementById('full-name-error') },
    email: { input: emailInput, error: document.getElementById('email-error') },
    phone: { input: phoneInput, error: document.getElementById('phone-error') },
    city: { input: cityInput, error: document.getElementById('city-error') },
    experience: { input: experienceSelect, error: document.getElementById('experience-error') },
    notes: { input: notesInput, error: document.getElementById('notes-error') },
    workshop: { input: workshopSelect, error: document.getElementById('workshop-error') },
    ticket: { input: ticketFieldset, error: document.getElementById('ticket-error'), container: ticketFieldset },
    seats: { input: seatCountEl, error: document.getElementById('seat-error'), container: qtyRow },
    terms: { input: termsInput, error: document.getElementById('terms-error'), container: termsRow }
  };

  var validationOrder = [
    'fullName', 'email', 'phone', 'city', 'experience', 'notes',
    'workshop', 'ticket', 'seats', 'terms'
  ];

  function setFieldError(fieldKey, message) {
    var field = fieldElements[fieldKey];

    if (!field || !field.error) {
      return;
    }

    field.error.textContent = message;
    field.error.hidden = false;

    if (fieldKey === 'ticket') {
      ticketFieldset.setAttribute('aria-invalid', 'true');
      ticketFieldset.classList.add('is-invalid');
      ticketGrid.querySelectorAll('input[name="ticket"]').forEach(function (input) {
        input.setAttribute('aria-invalid', 'true');
      });
    } else if (fieldKey === 'seats') {
      qtyRow.classList.add('is-invalid');
      seatCountEl.setAttribute('aria-invalid', 'true');
    } else if (fieldKey === 'terms') {
      termsInput.setAttribute('aria-invalid', 'true');
      termsRow.classList.add('is-invalid');
    } else if (field.input) {
      field.input.setAttribute('aria-invalid', 'true');
    }
  }

  function clearFieldError(fieldKey) {
    var field = fieldElements[fieldKey];

    if (!field || !field.error) {
      return;
    }

    field.error.textContent = '';
    field.error.hidden = true;

    if (fieldKey === 'ticket') {
      ticketFieldset.removeAttribute('aria-invalid');
      ticketFieldset.classList.remove('is-invalid');
      ticketGrid.querySelectorAll('input[name="ticket"]').forEach(function (input) {
        input.removeAttribute('aria-invalid');
      });
    } else if (fieldKey === 'seats') {
      qtyRow.classList.remove('is-invalid');
      seatCountEl.removeAttribute('aria-invalid');
    } else if (fieldKey === 'terms') {
      termsInput.removeAttribute('aria-invalid');
      termsRow.classList.remove('is-invalid');
    } else if (field.input) {
      field.input.removeAttribute('aria-invalid');
    }
  }

  function clearAllFieldErrors() {
    validationOrder.forEach(clearFieldError);
    formErrors.hidden = true;
    formErrors.querySelector('ul').textContent = '';
  }

  function getFocusElement(fieldKey) {
    switch (fieldKey) {
      case 'fullName':
        return fullNameInput;
      case 'email':
        return emailInput;
      case 'phone':
        return phoneInput;
      case 'city':
        return cityInput;
      case 'experience':
        return experienceSelect;
      case 'notes':
        return notesInput;
      case 'workshop':
        return workshopSelect;
      case 'ticket': {
        var checked = getSelectedTicketInput();
        return checked || ticketGrid.querySelector('input[name="ticket"]');
      }
      case 'seats':
        return qtyMinusBtn.disabled && !qtyPlusBtn.disabled ? qtyPlusBtn : qtyMinusBtn;
      case 'terms':
        return termsInput;
      default:
        return confirmButton;
    }
  }

  function validateFieldValue(fieldKey) {
    switch (fieldKey) {
      case 'fullName': {
        var name = normalizeSpaces(fullNameInput.value);
        if (name.length < 3 || !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name)) {
          return 'Please enter your full name (at least 3 characters).';
        }
        return '';
      }

      case 'email': {
        var email = String(emailInput.value || '').trim();
        if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
          return 'That email doesn’t look right.';
        }
        return '';
      }

      case 'phone': {
        var phone = normalizePhone(phoneInput.value);
        if (!/^08\d{8,12}$/.test(phone)) {
          return 'Use an Indonesian number starting with 08 (10–14 digits).';
        }
        return '';
      }

      case 'city':
        return String(cityInput.value || '').trim().length >= 2
          ? ''
          : 'Tell us where you’re joining from.';

      case 'experience':
        return ['beginner', 'some', 'working'].indexOf(experienceSelect.value) !== -1
          ? ''
          : 'Pick your experience level.';

      case 'notes':
        return String(notesInput.value || '').length > 200
          ? 'Keep notes under 200 characters.'
          : '';

      case 'workshop': {
        var workshop = getWorkshopById(workshopSelect.value);

        if (!workshop) {
          return 'Choose a workshop to continue.';
        }

        if (getSeatsLeft(workshop) === 0) {
          return 'This workshop is sold out.';
        }

        return '';
      }

      case 'ticket':
        return getSelectedTicket() ? '' : 'Select a ticket type.';

      case 'seats': {
        var selectedWorkshop = getSelectedWorkshop();

        if (!selectedWorkshop) {
          return '';
        }

        var seatsLeft = getSeatsLeft(selectedWorkshop);

        if (seatsLeft === 0) {
          return 'Only 0 seats left for this session.';
        }

        if (!Number.isInteger(state.qty) || state.qty < 1 || state.qty > MAX_SEATS) {
          return 'Choose between 1 and ' + MAX_SEATS + ' seats.';
        }

        if (state.qty > seatsLeft) {
          return 'Only ' + seatsLeft + (seatsLeft === 1 ? ' seat' : ' seats') +
            ' left for this session.';
        }

        return '';
      }

      case 'terms':
        return termsInput.checked
          ? ''
          : 'Please confirm you understand this is a demo booking.';

      default:
        return '';
    }
  }

  function validateField(fieldKey) {
    touched[fieldKey] = true;

    var message = validateFieldValue(fieldKey);

    if (message) {
      setFieldError(fieldKey, message);
    } else {
      clearFieldError(fieldKey);
    }

    return {
      key: fieldKey,
      message: message,
      valid: !message,
      focusEl: getFocusElement(fieldKey)
    };
  }

  function showErrorSummary(errors) {
    var list = formErrors.querySelector('ul');
    list.textContent = '';

    errors.forEach(function (error) {
      list.appendChild(createElement('li', '', error.message));
    });

    formErrors.hidden = errors.length === 0;
  }

  function validateForm() {
    var errors = [];

    validationOrder.forEach(function (fieldKey) {
      var result = validateField(fieldKey);

      if (!result.valid) {
        errors.push(result);
      }
    });

    showErrorSummary(errors);

    return {
      valid: errors.length === 0,
      errors: errors
    };
  }

  /* -------------------------------------------------------
     Mengumpulkan data dan konfirmasi
     ------------------------------------------------------- */
  function collectParticipant() {
    var experienceOption = experienceSelect.options[experienceSelect.selectedIndex];
    var experienceLabel = experienceOption
      ? String(experienceOption.textContent).split('—')[0].trim()
      : '';

    return {
      experienceLabel: experienceLabel,
      participant: {
        fullName: normalizeSpaces(fullNameInput.value),
        email: String(emailInput.value || '').trim(),
        phone: normalizePhone(phoneInput.value),
        city: String(cityInput.value || '').trim(),
        experience: experienceSelect.value,
        notes: String(notesInput.value || '').trim()
      }
    };
  }

  function getBookingDraft() {
    var workshop = getSelectedWorkshop();
    var ticket = getSelectedTicket();
    var collected = collectParticipant();

    return {
      workshop: workshop,
      ticket: ticket,
      qty: state.qty,
      totals: calcTotals(workshop, ticket, state.qty),
      participant: collected.participant,
      experienceLabel: collected.experienceLabel
    };
  }

  function fillConfirmation(draft) {
    confirmParticipantName.textContent = draft.participant.fullName;
    confirmParticipantContact.textContent =
      draft.participant.email + ' · ' + draft.participant.phone +
      ' · ' + draft.participant.city;
    confirmParticipantExperience.textContent = draft.experienceLabel;

    confirmNotesRow.hidden = !draft.participant.notes;
    confirmParticipantNotes.textContent = draft.participant.notes;

    confirmWorkshopTitle.textContent = draft.workshop ? draft.workshop.title : '';
    confirmWorkshopMeta.textContent = draft.workshop
      ? formatDateLong(draft.workshop.date) + ' · ' + draft.workshop.time +
        ' WIB · ' + draft.workshop.mentor.name
      : '';
    confirmTicketMeta.textContent = draft.ticket
      ? draft.ticket.name + ' · ' + draft.qty + (draft.qty === 1 ? ' seat' : ' seats')
      : '';
    confirmTotal.textContent = formatRupiah(draft.totals.total);

    saveError.textContent = '';
    saveError.hidden = true;
  }

  function generateBookingCode(bookings) {
    var existing = {};
    var code = '';

    bookings.forEach(function (booking) {
      if (booking && booking.id) {
        existing[booking.id] = true;
      }
    });

    do {
      code = 'PX-' + Date.now().toString(36).slice(-6).toUpperCase();
    } while (existing[code]);

    return code;
  }

  function fillSuccess(booking) {
    successCode.textContent = booking.id;
    successWorkshopTitle.textContent = booking.workshopTitle;
    successWorkshopMeta.textContent = formatDateLong(booking.workshopDate) + ' · ' +
      booking.workshopTime + ' WIB';
    successTicketMeta.textContent = booking.ticketName + ' · ' + booking.qty +
      (booking.qty === 1 ? ' seat' : ' seats');
    successTotal.textContent = formatRupiah(booking.total);
  }

  function appendPrintRow(label, value) {
    var row = createElement('div', 'print-row');
    row.appendChild(createElement('span', '', label));
    row.appendChild(createElement('strong', '', value));
    printSummaryEl.appendChild(row);
  }

  function fillPrintSummary(booking) {
    printSummaryEl.textContent = '';
    document.body.classList.add('is-printing-ticket');

    var head = createElement('div', 'print-head');
    var brand = createElement('div', 'print-brand', 'PIXORA.');
    brand.appendChild(createElement('small', '', 'Make · Explore · Create'));
    head.appendChild(brand);
    head.appendChild(createElement(
      'span',
      'print-status' + (booking.status === BOOKING_STATUS.cancelled ? ' print-status--cancelled' : ''),
      booking.status === BOOKING_STATUS.cancelled ? 'Cancelled' : 'Confirmed'
    ));
    printSummaryEl.appendChild(head);
    printSummaryEl.appendChild(createElement('h1', 'print-workshop', booking.workshopTitle));
    printSummaryEl.appendChild(createElement(
      'p',
      'print-sub',
      formatDateLong(booking.workshopDate) + ' · ' + booking.workshopTime + ' WIB' +
        (booking.duration ? ' · ' + booking.duration : '')
    ));

    appendPrintRow('Booking reference', booking.id);
    appendPrintRow('Location', (booking.location || 'PIXORA Studio, Yogyakarta') + ' · ' + (booking.mode || 'On-site'));
    appendPrintRow('Mentor', booking.mentor);
    appendPrintRow('Ticket', booking.ticketName);
    appendPrintRow('Seats', String(booking.qty));
    appendPrintRow('Unit price', formatRupiah(booking.unitPrice));
    appendPrintRow('Total', formatRupiah(booking.total));
    appendPrintRow('Participant', booking.participant.fullName);
    appendPrintRow('Email', booking.participant.email);
    appendPrintRow('WhatsApp', booking.participant.phone);
    appendPrintRow('City', booking.participant.city);
    appendPrintRow('Experience', getExperienceLabelForBooking(booking.participant.experience));

    if (booking.participant.notes) {
      appendPrintRow('Notes', booking.participant.notes);
    }

    appendPrintRow('Booked at', formatBookingDateTime(booking.createdAt));

    if (booking.cancelledAt) {
      appendPrintRow('Cancelled at', formatBookingDateTime(booking.cancelledAt));
    }

    printSummaryEl.appendChild(createElement(
      'p',
      'print-note',
      'Demo booking summary — no payment was processed. This record is stored only in this browser. Please show the booking reference on arrival.'
    ));
    printSummaryEl.appendChild(createElement('p', 'print-foot', 'PIXORA · Season 01 / 2027 · hello@pixora.studio'));
  }
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('is-printing-ticket');
  });

  function printBooking(booking) {
    if (!booking) return;
    fillPrintSummary(booking);
    window.print();
  }

  /* -------------------------------------------------------
     Riwayat booking
     ------------------------------------------------------- */
  function getExperienceLabelForBooking(value) {
    var normalized = String(value || '').trim().toLowerCase();

    if (normalized === 'beginner') {
      return 'Beginner';
    }

    if (normalized === 'some') {
      return 'Some experience';
    }

    if (normalized === 'working') {
      return 'Working designer';
    }

    return String(value || '');
  }

  function sortBookingsNewestFirst(bookings) {
    return bookings.slice().sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  function createHistoryEmptyState(bookings) {
    var empty = createElement('div', 'history-empty');

    if (bookings.length === 0) {
      empty.appendChild(createElement(
        'h3',
        '',
        'No seats saved yet. Your next favorite class is waiting.'
      ));
      empty.appendChild(createElement(
        'p',
        '',
        'Your confirmed and cancelled demo bookings will appear here after you reserve a seat.'
      ));

      var cta = createElement('a', 'btn btn--primary', 'Browse workshops');
      cta.href = 'workshops.html';
      empty.appendChild(cta);
    } else if (historyFilter === BOOKING_STATUS.confirmed) {
      empty.appendChild(createElement('h3', '', 'No confirmed bookings yet.'));
      empty.appendChild(createElement(
        'p',
        '',
        'Confirmed bookings will appear here. Try the All filter to see your full history.'
      ));
    } else if (historyFilter === BOOKING_STATUS.cancelled) {
      empty.appendChild(createElement('h3', '', 'No cancelled bookings yet.'));
      empty.appendChild(createElement(
        'p',
        '',
        'Cancelled bookings will appear here if you release a seat later.'
      ));
    } else {
      empty.appendChild(createElement('h3', '', 'No bookings to show.'));
    }

    return empty;
  }

  function createBookingFact(label, value) {
    var fact = document.createElement('div');
    fact.appendChild(createElement('dt', '', label));
    fact.appendChild(createElement('dd', '', value));
    return fact;
  }

  function appendDetailFact(list, label, value) {
    list.appendChild(createBookingFact(label, value));
  }

  function createBookingCard(booking, index) {
    var card = createElement(
      'article',
      booking.status === BOOKING_STATUS.cancelled
        ? 'booking-card booking-card--muted'
        : 'booking-card'
    );
    card.dataset.bookingId = booking.id;

    var head = createElement('div', 'booking-card__head');
    var headMain = document.createElement('div');
    headMain.appendChild(createElement('span', 'booking-code', booking.id));
    headMain.appendChild(createElement('h3', '', booking.workshopTitle));
    head.appendChild(headMain);
    head.appendChild(createElement(
      'span',
      'status ' + (booking.status === BOOKING_STATUS.cancelled
        ? 'status--cancelled'
        : 'status--confirmed'),
      booking.status === BOOKING_STATUS.cancelled ? 'Cancelled' : 'Confirmed'
    ));
    card.appendChild(head);

    var body = document.createElement('div');
    body.appendChild(createElement(
      'p',
      'booking-date',
      formatDateLong(booking.workshopDate) + ' · ' + booking.workshopTime +
        ' WIB · ' + booking.mentor
    ));

    var facts = createElement('dl', 'booking-facts');
    facts.appendChild(createBookingFact('Ticket', booking.ticketName));
    facts.appendChild(createBookingFact('Seats', String(booking.qty)));
    facts.appendChild(createBookingFact('Total', formatRupiah(booking.total)));
    body.appendChild(facts);

    var bookedText = 'Booked ' + formatBookingDateTime(booking.createdAt);

    if (booking.status === BOOKING_STATUS.cancelled && booking.cancelledAt) {
      bookedText += ' · Cancelled ' + formatBookingDateTime(booking.cancelledAt);
    }

    body.appendChild(createElement('p', 'booking-booked', bookedText));
    card.appendChild(body);

    var detailId = 'booking-detail-' + index;
    var detail = createElement('div', 'booking-detail');
    detail.id = detailId;
    detail.hidden = true;

    var detailList = createElement('dl', 'booking-detail-list');
    appendDetailFact(detailList, 'Participant', booking.participant.fullName);
    appendDetailFact(detailList, 'Email', booking.participant.email);
    appendDetailFact(detailList, 'WhatsApp', booking.participant.phone);
    appendDetailFact(detailList, 'City', booking.participant.city);
    appendDetailFact(
      detailList,
      'Experience',
      getExperienceLabelForBooking(booking.participant.experience)
    );

    if (booking.participant.notes) {
      appendDetailFact(detailList, 'Notes', booking.participant.notes);
    }

    appendDetailFact(detailList, 'Unit price', formatRupiah(booking.unitPrice));
    appendDetailFact(detailList, 'Workshop', booking.workshopTitle);
    appendDetailFact(
      detailList,
      'Schedule',
      formatDateLong(booking.workshopDate) + ' · ' + booking.workshopTime + ' WIB'
    );
    appendDetailFact(detailList, 'Booked at', formatBookingDateTime(booking.createdAt));

    if (booking.cancelledAt) {
      appendDetailFact(detailList, 'Cancelled at', formatBookingDateTime(booking.cancelledAt));
    }

    detail.appendChild(detailList);
    card.appendChild(detail);

    var actions = createElement('div', 'booking-card__actions');
    var detailsButton = createElement('button', 'btn btn--ghost btn--sm', 'View details');
    detailsButton.type = 'button';
    detailsButton.dataset.action = 'view-details';
    detailsButton.dataset.bookingId = booking.id;
    detailsButton.setAttribute('aria-expanded', 'false');
    detailsButton.setAttribute('aria-controls', detailId);
    actions.appendChild(detailsButton);

    var printButton = createElement('button', 'btn btn--ghost btn--sm', 'Print ticket');
    printButton.type = 'button';
    printButton.dataset.action = 'print-booking';
    printButton.dataset.bookingId = booking.id;
    actions.appendChild(printButton);

    if (booking.status === BOOKING_STATUS.confirmed) {
      var cancelButton = createElement('button', 'btn btn--text-danger btn--sm', 'Cancel booking');
      cancelButton.type = 'button';
      cancelButton.dataset.action = 'cancel-booking';
      cancelButton.dataset.bookingId = booking.id;
      actions.appendChild(cancelButton);
    }

    card.appendChild(actions);
    return card;
  }

  function syncHistoryTabs(bookings) {
    var counts = {
      all: bookings.length,
      confirmed: 0,
      cancelled: 0
    };

    bookings.forEach(function (booking) {
      if (booking.status === BOOKING_STATUS.confirmed) {
        counts.confirmed += 1;
      } else if (booking.status === BOOKING_STATUS.cancelled) {
        counts.cancelled += 1;
      }
    });

    historyCountAll.textContent = String(counts.all);
    historyCountConfirmed.textContent = String(counts.confirmed);
    historyCountCancelled.textContent = String(counts.cancelled);

    historyTabButtons.forEach(function (button) {
      var active = button.dataset.historyFilter === historyFilter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function renderHistory() {
    var bookings = sortBookingsNewestFirst(Storage.read());
    var filtered = bookings.filter(function (booking) {
      return historyFilter === 'all' || booking.status === historyFilter;
    });

    syncHistoryTabs(bookings);

    if (bookings.length === 0) {
      clearConfirmation.hidden = true;
      clearAllBtn.hidden = true;
    } else if (clearConfirmation.hidden) {
      clearAllBtn.hidden = false;
    }

    historyList.textContent = '';

    if (filtered.length === 0) {
      historyList.appendChild(createHistoryEmptyState(bookings));
      return;
    }

    var fragment = document.createDocumentFragment();

    filtered.forEach(function (booking, index) {
      fragment.appendChild(createBookingCard(booking, index));
    });

    historyList.appendChild(fragment);
  }

  function refreshRegistrationAvailability() {
    var selectedTicket = getSelectedTicket();
    var preferredWorkshopId = workshopSelect.value || initialWorkshopId;

    if (selectedTicket) {
      state.ticketId = selectedTicket.id;
    }

    populateWorkshopSelect(preferredWorkshopId);
    clampQty(false);
    renderTicketOptions();
    renderQtyControls();
    updateSummary();
  }

  function openCancelDialog(booking, trigger) {
    pendingCancelBookingId = booking.id;
    cancelTrigger = trigger || null;
    cancelDialogFocusTarget = null;

    cancelBookingTitle.textContent = booking.workshopTitle;
    cancelBookingCode.textContent = booking.id;
    cancelBookingMeta.textContent = formatDateLong(booking.workshopDate) + ' · ' +
      booking.workshopTime + ' WIB · ' + booking.ticketName + ' · ' + booking.qty +
      (booking.qty === 1 ? ' seat' : ' seats') + ' · ' + formatRupiah(booking.total);
    cancelBookingError.textContent = '';
    cancelBookingError.hidden = true;
    confirmCancelBtn.disabled = false;

    showDialog(cancelDialog);
    keepBookingBtn.focus({ preventScroll: true });
  }

  function closeCancelDialog(focusTarget) {
    cancelDialogFocusTarget = focusTarget || cancelTrigger || historyTitle;
    closeDialog(cancelDialog);
  }

  function confirmCancelBooking() {
    if (!pendingCancelBookingId || isCancelling) {
      return;
    }

    isCancelling = true;
    confirmCancelBtn.disabled = true;
    cancelBookingError.hidden = true;
    cancelBookingError.textContent = '';

    var updated = null;

    try {
      updated = Storage.update(pendingCancelBookingId, {
        status: BOOKING_STATUS.cancelled,
        cancelledAt: new Date().toISOString()
      });
    } catch (error) {
      isCancelling = false;
      confirmCancelBtn.disabled = false;
      cancelBookingError.textContent =
        'This booking could not be cancelled in this browser. Please try again.';
      cancelBookingError.hidden = false;
      return;
    }

    isCancelling = false;
    confirmCancelBtn.disabled = false;
    cancelledBookingForToast = updated.id;
    pendingCancelBookingId = null;
    closeCancelDialog(historyTitle);
    renderHistory();
    refreshRegistrationAvailability();
  }

  function setClearConfirmation(open) {
    clearConfirmation.hidden = !open;
    clearAllBtn.hidden = open || Storage.read().length === 0;

    if (open) {
      historyStorageError.hidden = true;
      historyStorageError.textContent = '';
      confirmClearBtn.focus();
    }
  }

  function clearAllBookings() {
    try {
      Storage.clear();
    } catch (error) {
      clearConfirmation.hidden = true;
      clearAllBtn.hidden = false;
      historyStorageError.textContent =
        'Bookings could not be cleared in this browser. Please try again.';
      historyStorageError.hidden = false;
      clearAllBtn.focus();
      return;
    }

    historyFilter = 'all';
    clearConfirmation.hidden = true;
    historyStorageError.hidden = true;
    historyStorageError.textContent = '';
    renderHistory();
    refreshRegistrationAvailability();
    historyTitle.focus();
    showToast('All bookings cleared from this browser.');
  }

  function getWorkshopIdFromUrl() {
    return new URLSearchParams(window.location.search).get('workshop') || '';
  }

  function chooseResetWorkshopId() {
    var initial = getWorkshopById(initialWorkshopId);

    if (initial && getSeatsLeft(initial) > 0) {
      return initial.id;
    }

    var firstAvailable = WORKSHOPS.slice()
      .sort(function (a, b) { return a.date.localeCompare(b.date); })
      .find(function (workshop) {
        return getSeatsLeft(workshop) > 0;
      });

    return firstAvailable ? firstAvailable.id : '';
  }

  function resetRegistration() {
    fullNameInput.value = '';
    emailInput.value = '';
    phoneInput.value = '';
    cityInput.value = '';
    experienceSelect.value = '';
    notesInput.value = '';
    termsInput.checked = false;

    touched = {};
    isSubmitting = false;
    isSaving = false;
    pendingDraft = null;
    saveBookingBtn.disabled = false;
    confirmButton.disabled = false;

    populateWorkshopSelect(chooseResetWorkshopId());
    state.ticketId = DEFAULT_TICKET_ID;
    state.qty = DEFAULT_QTY;

    clearAllFieldErrors();
    clampQty(false);
    renderTicketOptions();
    renderQtyControls();
    updateSummary();
  }

  function focusFirstError(errors) {
    if (errors.length > 0 && errors[0].focusEl) {
      errors[0].focusEl.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting || isSaving) {
      return;
    }

    var validation = validateForm();

    if (!validation.valid) {
      focusFirstError(validation.errors);
      return;
    }

    pendingDraft = getBookingDraft();
    fillConfirmation(pendingDraft);

    isSubmitting = true;
    confirmButton.disabled = true;
    saveBookingBtn.disabled = false;
    showDialog(confirmationDialog);
    keepEditingBtn.focus({ preventScroll: true });
  }

  function savePendingBooking() {
    if (!pendingDraft || isSaving) {
      return;
    }

    var validation = validateForm();

    if (!validation.valid) {
      suppressConfirmationCloseFocus = true;
      closeDialog(confirmationDialog);
      pendingDraft = null;
      isSubmitting = false;
      confirmButton.disabled = false;
      focusFirstError(validation.errors);
      return;
    }

    pendingDraft = getBookingDraft();

    isSaving = true;
    saveBookingBtn.disabled = true;
    saveError.hidden = true;
    saveError.textContent = '';

    var bookings = Storage.read();
    var booking = createBookingFn({
      id: generateBookingCode(bookings),
      workshop: pendingDraft.workshop,
      ticket: pendingDraft.ticket,
      qty: pendingDraft.qty,
      participant: pendingDraft.participant
    });

    try {
      Storage.add(booking);
    } catch (error) {
      isSaving = false;
      saveBookingBtn.disabled = false;
      saveError.textContent =
        'This booking could not be saved in this browser. Please try again.';
      saveError.hidden = false;
      return;
    }

    historyFilter = 'all';
    renderHistory();
    savedBookingCodeForToast = booking.id;
    lastSavedBooking = booking;
    fillSuccess(booking);
    suppressConfirmationCloseFocus = true;
    closeDialog(confirmationDialog);
    resetRegistration();
    showDialog(successDialog);
    successCloseBtn.focus({ preventScroll: true });

    window.setTimeout(function () {
      suppressConfirmationCloseFocus = false;
    }, 0);
  }

  function closeSuccess(focusTarget) {
    successFocusTarget = focusTarget || confirmButton;
    closeDialog(successDialog);
  }

  /* -------------------------------------------------------
     Event listener
     ------------------------------------------------------- */
  function bindTextField(fieldKey, input) {
    input.addEventListener('focusout', function () {
      validateField(fieldKey);
    });

    input.addEventListener('input', function () {
      if (touched[fieldKey]) {
        validateField(fieldKey);
      }
    });
  }

  bindTextField('fullName', fullNameInput);
  bindTextField('email', emailInput);
  bindTextField('phone', phoneInput);
  bindTextField('city', cityInput);
  bindTextField('notes', notesInput);

  experienceSelect.addEventListener('focusout', function () {
    validateField('experience');
  });

  experienceSelect.addEventListener('change', function () {
    touched.experience = true;
    validateField('experience');
  });

  termsInput.addEventListener('focusout', function () {
    validateField('terms');
  });

  termsInput.addEventListener('change', function () {
    touched.terms = true;
    validateField('terms');
  });

  workshopSelect.addEventListener('change', function () {
    state.workshopId = workshopSelect.value;
    touched.workshop = true;
    validateField('workshop');

    var clamped = clampQty(true);

    if (!clamped) {
      validateField('seats');
    }

    renderTicketOptions();
    renderQtyControls();
    updateSummary();
  });

  ticketGrid.addEventListener('change', function (event) {
    var input = event.target.closest('input[name="ticket"]');

    if (!input) {
      return;
    }

    state.ticketId = input.checked ? input.value : '';
    touched.ticket = true;
    validateField('ticket');
    updateSummary();
  });

  ticketFieldset.addEventListener('focusout', function (event) {
    if (!event.relatedTarget || !ticketFieldset.contains(event.relatedTarget)) {
      validateField('ticket');
    }
  });

  function changeQty(delta) {
    if (isSubmitting || isSaving) {
      return;
    }

    var workshop = getSelectedWorkshop();

    if (!workshop) {
      validateField('workshop');
      return;
    }

    var maxSeats = getMaxSeats(workshop);

    if (maxSeats === 0) {
      state.qty = 0;
    } else {
      state.qty = Math.max(1, Math.min(maxSeats, state.qty + delta));
    }

    touched.seats = true;
    validateField('seats');
    renderQtyControls();
    updateSummary();
  }

  qtyMinusBtn.addEventListener('click', function () {
    changeQty(-1);
  });

  qtyPlusBtn.addEventListener('click', function () {
    changeQty(1);
  });

  form.addEventListener('submit', handleSubmit);

  form.addEventListener('reset', function (event) {
    event.preventDefault();
    resetRegistration();
    showToast('Form reset. Your details and selections were cleared.');
  });

  keepEditingBtn.addEventListener('click', function () {
    closeDialog(confirmationDialog);
  });

  confirmationCloseBtn.addEventListener('click', function () {
    closeDialog(confirmationDialog);
  });

  saveBookingBtn.addEventListener('click', savePendingBooking);

  confirmationDialog.addEventListener('click', function (event) {
    if (event.target === confirmationDialog) {
      closeDialog(confirmationDialog);
    }
  });

  confirmationDialog.addEventListener('close', function () {
    saveBookingBtn.disabled = false;
    saveError.hidden = true;
    saveError.textContent = '';

    if (suppressConfirmationCloseFocus) {
      return;
    }

    pendingDraft = null;
    isSubmitting = false;
    confirmButton.disabled = false;
    confirmButton.focus({ preventScroll: true });
  });

  successCloseBtn.addEventListener('click', function () {
    closeSuccess(confirmButton);
  });

  viewBookingsBtn.addEventListener('click', function () {
    closeSuccess(historyTitle);
  });

  bookAnotherBtn.addEventListener('click', function () {
    closeSuccess(fullNameInput);
  });

  printBookingBtn.addEventListener('click', function () {
    if (!lastSavedBooking) return;
    var booking = lastSavedBooking;
    closeSuccess(confirmButton);
    window.setTimeout(function () {
      printBooking(booking);
    }, 80);
  });

  successDialog.addEventListener('click', function (event) {
    if (event.target === successDialog) {
      closeSuccess(confirmButton);
    }
  });

  successDialog.addEventListener('close', function () {
    var target = successFocusTarget || confirmButton;
    successFocusTarget = null;

    if (target === historyTitle || target === fullNameInput) {
      target.focus();
    } else {
      target.focus({ preventScroll: true });
    }

    if (savedBookingCodeForToast) {
      showToast('Booking ' + savedBookingCodeForToast + ' saved on this device.');
      savedBookingCodeForToast = null;
    }
  });

  historyTabButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      historyFilter = button.dataset.historyFilter || 'all';
      renderHistory();
    });
  });

  historyList.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-action]');

    if (!button) {
      return;
    }

    var booking = Storage.read().find(function (item) {
      return item.id === button.dataset.bookingId;
    });

    if (!booking) {
      renderHistory();
      return;
    }

    if (button.dataset.action === 'view-details') {
      var detail = document.getElementById(button.getAttribute('aria-controls'));
      var expanded = button.getAttribute('aria-expanded') === 'true';

      if (detail) {
        detail.hidden = expanded;
      }

      button.setAttribute('aria-expanded', String(!expanded));
      button.textContent = expanded ? 'View details' : 'Hide details';
      return;
    }

    if (button.dataset.action === 'print-booking') {
      printBooking(booking);
      return;
    }

    if (button.dataset.action === 'cancel-booking' &&
        booking.status === BOOKING_STATUS.confirmed) {
      openCancelDialog(booking, button);
    }
  });

  keepBookingBtn.addEventListener('click', function () {
    closeCancelDialog(cancelTrigger);
  });

  confirmCancelBtn.addEventListener('click', confirmCancelBooking);

  cancelDialog.addEventListener('click', function (event) {
    if (event.target === cancelDialog) {
      closeCancelDialog(cancelTrigger);
    }
  });

  cancelDialog.addEventListener('close', function () {
    var target = cancelDialogFocusTarget || cancelTrigger || historyTitle;
    pendingCancelBookingId = null;
    cancelTrigger = null;
    cancelDialogFocusTarget = null;
    confirmCancelBtn.disabled = false;
    isCancelling = false;

    if (target && document.contains(target)) {
      if (target === historyTitle) {
        target.focus();
      } else {
        target.focus({ preventScroll: true });
      }
    } else {
      historyTitle.focus();
    }

    if (cancelledBookingForToast) {
      showToast(
        'Booking ' + cancelledBookingForToast +
        ' cancelled. Seats are available again.'
      );
      cancelledBookingForToast = null;
    }
  });

  clearAllBtn.addEventListener('click', function () {
    setClearConfirmation(true);
  });

  cancelClearBtn.addEventListener('click', function () {
    setClearConfirmation(false);
    clearAllBtn.focus();
  });

  confirmClearBtn.addEventListener('click', clearAllBookings);

  /* -------------------------------------------------------
     Inisialisasi
     ------------------------------------------------------- */
  populateWorkshopSelect(getWorkshopIdFromUrl());
  initialWorkshopId = state.workshopId;
  state.ticketId = DEFAULT_TICKET_ID;
  state.qty = DEFAULT_QTY;

  clampQty(false);
  renderTicketOptions();
  renderQtyControls();
  updateSummary();
  renderHistory();

  if (storageRepairNotice) {
    showToast('Saved booking data was damaged and has been reset safely.');
  }
})();
