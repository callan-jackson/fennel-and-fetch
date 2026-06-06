/* =============================================================================
 * booking.js — The public booking flow (book.html)
 * -----------------------------------------------------------------------------
 * Drives the whole "book an appointment" experience:
 *   • renders the service / size / add-on choosers from config
 *   • generates real, bookable time slots for the chosen date, respecting
 *     opening hours, the minimum lead time, service duration and any slots
 *     already taken (the studio grooms one dog at a time, so appointments
 *     must not overlap)
 *   • keeps a live price summary in sync
 *   • validates the form and saves the booking via the Store
 *   • shows a confirmation with a booking reference
 *
 * No account or login is needed to book — exactly as requested. The saved
 * booking then shows up in the admin dashboard (admin.html) on the same browser.
 * ===========================================================================*/

(function () {
  'use strict';

  var SITE = window.SITE;
  var UI = window.UI;
  var B = SITE.booking;

  // ----- The booking being built up as the visitor makes choices -----
  var state = {
    serviceId: null,
    size: null,
    addOns: {},   // map of addOnId -> true for ticked extras
    date: null,
    time: null,
  };

  /* --------------------------------------------------------- small helpers */
  function el(id) { return document.getElementById(id); }

  /** "09:30" -> 570 (minutes since midnight). */
  function timeToMins(t) { var p = t.split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); }

  /** 570 -> "09:30". */
  function minsToTime(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  }

  /** A Date -> local "YYYY-MM-DD" (NOT UTC, so the day can't slip a timezone). */
  function toISODate(d) {
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return y + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function getService(id) {
    return B.services.filter(function (s) { return s.id === id; })[0] || null;
  }
  function getSize(id) {
    return B.dogSizes.filter(function (s) { return s.id === id; })[0] || null;
  }

  /** Total price = chosen service (at the chosen size) + any ticked add-ons.
   *  Returns null until both a service AND a size are selected. */
  function computeTotal() {
    var svc = getService(state.serviceId);
    if (!svc || !state.size) return null;
    var total = svc.pricing[state.size] || 0;
    B.addOns.forEach(function (a) { if (state.addOns[a.id]) total += a.price; });
    return total;
  }

  /* ---------------------------------------------------------- RENDER: STEPS */

  // Step 1 — service radio cards.
  function renderServiceOptions() {
    var host = el('service-options');
    host.innerHTML = B.services.map(function (svc) {
      var from = Math.min(svc.pricing.small, svc.pricing.medium, svc.pricing.large);
      return (
        '<label class="option">' +
          '<input type="radio" name="service" value="' + svc.id + '" />' +
          '<span class="option__box">' +
            '<span class="option__title">' + UI.icon(svc.icon, { size: 20 }) + UI.escapeHtml(svc.name) + '</span>' +
            '<span class="option__desc">' + UI.escapeHtml(svc.description) + '</span>' +
            '<span class="option__price">From ' + UI.money(from).replace('.00', '') + ' · ' + svc.durationMins + ' min</span>' +
          '</span>' +
        '</label>'
      );
    }).join('');
  }

  // Step 2 — dog size radio cards (price shown updates with the chosen service).
  function renderSizeOptions() {
    var host = el('size-options');
    var svc = getService(state.serviceId);
    host.innerHTML = B.dogSizes.map(function (sz) {
      var priceLine = svc
        ? '<span class="option__price">' + UI.money(svc.pricing[sz.id]).replace('.00', '') + '</span>'
        : '';
      return (
        '<label class="option">' +
          '<input type="radio" name="size" value="' + sz.id + '"' + (state.size === sz.id ? ' checked' : '') + ' />' +
          '<span class="option__box">' +
            '<span class="option__title">' + UI.escapeHtml(sz.label) + '</span>' +
            '<span class="option__desc">' + UI.escapeHtml(sz.note) + '</span>' +
            priceLine +
          '</span>' +
        '</label>'
      );
    }).join('');
  }

  // Step 3 — add-on checkboxes.
  function renderAddOns() {
    var host = el('addon-list');
    host.innerHTML = B.addOns.map(function (a) {
      return (
        '<label class="addon" data-id="' + a.id + '">' +
          '<input type="checkbox" name="addon" value="' + a.id + '" />' +
          '<span class="addon__name">' + UI.escapeHtml(a.name) + '</span>' +
          '<span class="addon__price">+' + UI.money(a.price).replace('.00', '') + '</span>' +
        '</label>'
      );
    }).join('');
  }

  // Step 4 — set up the date input's allowed range + a friendly hint.
  function setupDate() {
    var input = el('date');
    var now = new Date();

    // Earliest bookable date = today shifted by the minimum lead time.
    var earliest = new Date(now.getTime() + B.minLeadHours * 60 * 60 * 1000);
    // Latest = today + the maximum advance window.
    var latest = new Date(now.getTime() + B.maxAdvanceDays * 24 * 60 * 60 * 1000);
    input.min = toISODate(earliest);
    input.max = toISODate(latest);

    // Hint listing the closed day(s) and the notice period.
    var closedDays = B.openingHours.filter(function (d) { return d.closed; }).map(function (d) { return d.name; });
    var hint = el('hours-hint');
    hint.textContent =
      (closedDays.length ? 'Closed ' + closedDays.join(' & ') + '. ' : '') +
      'Please book at least ' + B.minLeadHours + ' hours ahead.';

    input.addEventListener('change', function () {
      state.date = input.value || null;
      state.time = null; // a new date invalidates any previously-picked time
      clearError('date');
      renderSlots();
      renderSummary();
    });
  }

  /* ------------------------------------------------------- RENDER: TIME SLOTS */

  /**
   * The single source of truth for whether a given start time can be booked.
   * A slot is bookable only if ALL of these hold:
   *   • the studio is open that weekday
   *   • the whole appointment (start + service duration) finishes by closing
   *   • it starts at/after opening and at least `minLeadHours` from now
   *   • it does not overlap an existing (non-cancelled) appointment
   * Used both to render the slot grid AND to re-validate on submit, so the two
   * can never disagree (this closes the "change service after picking a time"
   * gap where a stale time could otherwise slip past validation).
   * @returns {boolean}
   */
  function isSlotBookable(serviceId, dateISO, time) {
    var svc = getService(serviceId);
    if (!svc || !dateISO || !time) return false;

    var weekday = new Date(dateISO + 'T00:00').getDay(); // 0 = Sunday
    var oh = B.openingHours.filter(function (d) { return d.day === weekday; })[0];
    if (!oh || oh.closed) return false;

    var t = timeToMins(time);
    var duration = svc.durationMins;
    if (t < timeToMins(oh.open)) return false;       // before opening
    if (t + duration > timeToMins(oh.close)) return false; // runs past closing

    // Lead time: must be at least minLeadHours from now.
    var slotMs = new Date(dateISO + 'T' + time).getTime();
    if (slotMs < Date.now() + B.minLeadHours * 60 * 60 * 1000) return false;

    // No overlap with an existing booking (one dog at a time).
    var interval = B.slotIntervalMins;
    var clash = window.Store.getActiveForDate(dateISO).some(function (b) {
      var bStart = timeToMins(b.time);
      var bEnd = bStart + (b.durationMins || interval);
      return t < bEnd && bStart < t + duration;
    });
    return !clash;
  }

  function renderSlots() {
    var area = el('slot-area');

    if (!state.serviceId) {
      area.innerHTML = '<p class="slot-message">Please choose a service first (step 1).</p>';
      return;
    }
    if (!state.date) {
      area.innerHTML = '<p class="slot-message">Choose a date above to see available times.</p>';
      return;
    }

    var svc = getService(state.serviceId);
    var duration = svc.durationMins;
    var weekday = new Date(state.date + 'T00:00').getDay();

    var oh = B.openingHours.filter(function (d) { return d.day === weekday; })[0];
    if (!oh || oh.closed) {
      area.innerHTML = '<p class="slot-message">We\'re closed on ' + (oh ? oh.name : 'that day') + 's — please pick another date.</p>';
      return;
    }

    var openMin = timeToMins(oh.open);
    var closeMin = timeToMins(oh.close);
    var interval = B.slotIntervalMins;

    var html = '';
    var anyEnabled = false;

    // Generate candidate start times; isSlotBookable() decides availability so
    // the rule lives in exactly one place.
    for (var t = openMin; t + duration <= closeMin; t += interval) {
      var time = minsToTime(t);
      var bookable = isSlotBookable(state.serviceId, state.date, time);
      if (bookable) anyEnabled = true;
      var selected = state.time === time;

      html +=
        '<button type="button" class="slot' + (selected ? ' is-selected' : '') + '" ' +
        'data-time="' + time + '" aria-pressed="' + (selected ? 'true' : 'false') + '"' +
        (bookable ? '' : ' disabled') + '>' + UI.formatTime(time) + '</button>';
    }

    if (!anyEnabled) {
      area.innerHTML = '<p class="slot-message">Sorry, there are no free times left on this day. Please try another date.</p>';
      return;
    }
    area.innerHTML = '<div class="slot-grid">' + html + '</div>';
  }

  /* ------------------------------------------------------- RENDER: SUMMARY */

  function renderSummary() {
    var host = el('summary-content');
    var svc = getService(state.serviceId);
    var size = getSize(state.size);
    var rows = '';

    function row(label, value) {
      return '<div class="summary__row"><span class="lbl">' + label + '</span><span class="val">' + value + '</span></div>';
    }

    if (!svc && !state.date) {
      host.innerHTML = '<p class="summary__empty">Your selections will appear here as you go. Nothing is booked until you confirm.</p>';
      return;
    }

    if (svc) {
      rows += row('Service', UI.escapeHtml(svc.name));
      rows += row('Duration', svc.durationMins + ' min');
    }
    if (size) rows += row('Size', UI.escapeHtml(size.label.split('(')[0].trim()));

    // List each ticked add-on with its price.
    B.addOns.forEach(function (a) {
      if (state.addOns[a.id]) rows += row(UI.escapeHtml(a.name), '+' + UI.money(a.price).replace('.00', ''));
    });

    if (state.date) rows += row('Date', UI.formatDate(state.date));
    if (state.time) rows += row('Time', UI.formatTime(state.time));

    var total = computeTotal();
    var totalHtml =
      '<div class="summary__total"><span class="lbl">Estimated total</span>' +
      '<span class="val">' + (total === null ? '—' : UI.money(total).replace('.00', '')) + '</span></div>';

    host.innerHTML =
      rows + totalHtml +
      '<p class="summary__note">Final price is confirmed at your appointment. No payment is taken online.</p>';
  }

  /* ----------------------------------------------------------- VALIDATION */

  /** Show/hide an inline error. `key` matches an element id "error-<key>". */
  function setError(key, show) {
    var node = el('error-' + key);
    if (node) node.classList.toggle('is-shown', !!show);
    var input = el(key);
    if (input && input.tagName) input.setAttribute('aria-invalid', show ? 'true' : 'false');
  }
  function clearError(key) { setError(key, false); }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Phone may only contain digits and common separators (no quotes/brackets that
  // could break out of an attribute when later rendered) — defence in depth
  // alongside HTML-escaping in the admin view.
  var PHONE_RE = /^[0-9+()\-\s]+$/;

  /** Validate every required choice/field. Returns true if all good and marks
   *  any problems inline. */
  function validate() {
    var ok = true;
    function fail(key) { setError(key, true); ok = false; }

    if (!state.serviceId) fail('service');
    if (!state.size) fail('size');
    if (!state.date) fail('date');
    // Re-check the time against the live rules, not just "is something picked",
    // so a stale selection (e.g. after switching service) can't slip through.
    if (!state.time || !isSlotBookable(state.serviceId, state.date, state.time)) fail('time');

    var name = el('ownerName').value.trim();
    var phone = el('phone').value.trim();
    var email = el('email').value.trim();
    var dogName = el('dogName').value.trim();

    if (!name) fail('ownerName'); else clearError('ownerName');
    // Need at least 7 digits, and only phone-safe characters.
    if (phone.replace(/[^0-9]/g, '').length < 7 || !PHONE_RE.test(phone)) fail('phone'); else clearError('phone');
    if (!EMAIL_RE.test(email)) fail('email'); else clearError('email');
    if (!dogName) fail('dogName'); else clearError('dogName');

    return ok;
  }

  /* -------------------------------------------------------------- SUBMIT */

  function handleSubmit(e) {
    e.preventDefault();

    if (!validate()) {
      // Move focus to the first thing that needs fixing.
      var firstError = document.querySelector('.field__error.is-shown');
      if (firstError && firstError.scrollIntoView) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      UI.toast('Please check the highlighted fields.', 'error');
      return;
    }

    var svc = getService(state.serviceId);
    var size = getSize(state.size);

    // Collect the ticked add-ons (ids + names for display resilience).
    var addOnIds = [];
    var addOnNames = [];
    B.addOns.forEach(function (a) {
      if (state.addOns[a.id]) { addOnIds.push(a.id); addOnNames.push(a.name); }
    });

    var booking = {
      ownerName: el('ownerName').value.trim(),
      email: el('email').value.trim(),
      phone: el('phone').value.trim(),
      dogName: el('dogName').value.trim(),
      dogBreed: el('dogBreed').value.trim(),
      dogSize: state.size,
      dogSizeLabel: size ? size.label : '',
      service: state.serviceId,
      serviceName: svc.name,
      durationMins: svc.durationMins,
      addOns: addOnIds,
      addOnNames: addOnNames,
      date: state.date,
      time: state.time,
      price: computeTotal(),
      notes: el('notes').value.trim(),
    };

    // Persist it (Store adds the reference, timestamp and "pending" status).
    var saved = window.Store.addBooking(booking, SITE.brand.refPrefix);
    if (!saved) {
      UI.toast('Sorry, we couldn\'t save your booking. Please try again.', 'error');
      return;
    }
    showConfirmation(saved);
  }

  /* --------------------------------------------------------- CONFIRMATION */

  function showConfirmation(b) {
    el('booking-view').style.display = 'none';

    var addOnsLine = b.addOnNames && b.addOnNames.length
      ? '<div class="summary__row"><span class="lbl">Extras</span><span class="val">' + b.addOnNames.map(UI.escapeHtml).join(', ') + '</span></div>'
      : '';

    var panel = el('confirmation');
    panel.style.display = '';
    panel.innerHTML =
      '<div class="confirm__check">' + UI.icon('check', { size: 40 }) + '</div>' +
      '<h2>Thank you, ' + UI.escapeHtml(b.ownerName.split(' ')[0]) + '!</h2>' +
      '<p class="muted">Your appointment request has been received. We\'ll be in touch shortly to confirm. Here\'s your reference:</p>' +
      '<div class="confirm__ref">' + UI.escapeHtml(b.ref) + '</div>' +
      '<div class="confirm__details">' +
        '<div class="summary__row"><span class="lbl">Dog</span><span class="val">' + UI.escapeHtml(b.dogName) + (b.dogBreed ? ' · ' + UI.escapeHtml(b.dogBreed) : '') + '</span></div>' +
        '<div class="summary__row"><span class="lbl">Service</span><span class="val">' + UI.escapeHtml(b.serviceName) + '</span></div>' +
        addOnsLine +
        '<div class="summary__row"><span class="lbl">When</span><span class="val">' + UI.formatDate(b.date) + '<br>' + UI.formatTime(b.time) + '</span></div>' +
        '<div class="summary__row"><span class="lbl">Estimated total</span><span class="val">' + (b.price === null ? '—' : UI.money(b.price).replace('.00', '')) + '</span></div>' +
      '</div>' +
      '<div style="display:flex;gap:.7rem;flex-wrap:wrap;justify-content:center;">' +
        '<a class="btn btn--secondary" href="index.html">Back to home</a>' +
        '<button class="btn btn--primary" type="button" id="book-another">Book another dog in</button>' +
      '</div>';

    el('book-another').addEventListener('click', function () { window.location.reload(); });

    // Jump back to the top so the confirmation is in view.
    window.scrollTo({ top: 0, behavior: 'smooth' });
    UI.toast('Booking confirmed — reference ' + b.ref);
  }

  /* ------------------------------------------------------------- WIRING */

  function init() {
    renderServiceOptions();
    renderSizeOptions();
    renderAddOns();
    setupDate();
    renderSlots();
    renderSummary();

    var form = el('booking-form');

    // One change handler for all the radio/checkbox choices in the form.
    form.addEventListener('change', function (e) {
      var target = e.target;
      if (target.name === 'service') {
        state.serviceId = target.value;
        // A different service has a different duration, so a previously chosen
        // time may no longer fit — clear it and make the visitor re-pick.
        state.time = null;
        clearError('service');
        clearError('time');
        renderSizeOptions();   // refresh prices shown on the size cards
        renderSlots();         // duration changed → slots may differ
        renderSummary();
      } else if (target.name === 'size') {
        state.size = target.value;
        clearError('size');
        renderSummary();
      } else if (target.name === 'addon') {
        state.addOns[target.value] = target.checked;
        // Visual highlight on the add-on card.
        var label = target.closest('.addon');
        if (label) label.classList.toggle('is-checked', target.checked);
        renderSummary();
      }
    });

    // Pick a time slot (event delegation on the slot area).
    el('slot-area').addEventListener('click', function (e) {
      var btn = e.target.closest('.slot');
      if (!btn || btn.disabled) return;
      state.time = btn.getAttribute('data-time');
      clearError('time');
      // Update the selected styling + ARIA state without a full re-render.
      Array.prototype.forEach.call(el('slot-area').querySelectorAll('.slot'), function (s) {
        var on = s === btn;
        s.classList.toggle('is-selected', on);
        s.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderSummary();
    });

    form.addEventListener('submit', handleSubmit);

    UI.initHeader();
    UI.fillFooter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
