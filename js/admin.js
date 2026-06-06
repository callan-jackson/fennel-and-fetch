/* =============================================================================
 * admin.js — Staff dashboard (admin.html)
 * -----------------------------------------------------------------------------
 * The behind-the-login area where the studio sees and manages every booking
 * that visitors submit. Features:
 *   • a (demo) login gate
 *   • headline KPI cards
 *   • search, status filter and sorting
 *   • a bookings table with a full-detail modal
 *   • change a booking's status, delete a booking
 *   • export the current view to CSV
 *   • load sample data / clear everything (handy for demos)
 *
 * ⚠️  SECURITY NOTE: the "login" here is a plain comparison done in the browser
 * (see js/config.js). It keeps the dashboard tidy for a demo but provides NO
 * real protection — anyone can read the code. A production version would store
 * bookings in a hosted database and authenticate on a server.
 * ===========================================================================*/

(function () {
  'use strict';

  var SITE = window.SITE;
  var UI = window.UI;
  var Store = window.Store;

  // sessionStorage (not localStorage) so the "session" ends when the tab closes.
  var SESSION_KEY = 'gp_admin_session';

  function el(id) { return document.getElementById(id); }

  /* ----------------------------------------------------- config lookups */
  function getService(id) { return SITE.booking.services.filter(function (s) { return s.id === id; })[0] || null; }
  function statusMeta(id) { return SITE.booking.statuses.filter(function (s) { return s.id === id; })[0] || { id: id, label: id, color: '#888' }; }

  /** "YYYY-MM-DD" for today (local). */
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  /** Convert "#RRGGBB" + alpha to an rgba() string (for soft status badges). */
  function hexToRgba(hex, alpha) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substring(0, 2), 16);
    var g = parseInt(h.substring(2, 4), 16);
    var b = parseInt(h.substring(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  /** Status pill markup. Dark, high-contrast label on a soft tint, with a
   *  status-coloured dot (via the --dot custom property) as the colour cue —
   *  this keeps the text WCAG AA legible where coloured-on-tinted text failed. */
  function statusBadge(id) {
    var s = statusMeta(id);
    return '<span class="badge" style="--dot:' + s.color + ';background:' + hexToRgba(s.color, 0.14) + ';">' + UI.escapeHtml(s.label) + '</span>';
  }

  /* ============================================================ AUTH ===== */

  // sessionStorage can throw in private/locked-down browsers, so wrap access
  // (mirrors the defensive localStorage handling in store.js). On failure we
  // simply treat the user as signed out rather than crashing the page.
  function safeSessionGet(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
  function safeSessionSet(key, val) { try { sessionStorage.setItem(key, val); return true; } catch (e) { return false; } }
  function safeSessionRemove(key) { try { sessionStorage.removeItem(key); } catch (e) { /* ignore */ } }

  function isAuthed() { return safeSessionGet(SESSION_KEY) === '1'; }

  function showLogin() {
    el('login-view').style.display = 'grid';
    el('dashboard-view').style.display = 'none';
  }

  function showDashboard() {
    el('login-view').style.display = 'none';
    el('dashboard-view').style.display = 'flex';
    renderDashboard();
  }

  function handleLogin(e) {
    e.preventDefault();
    var u = el('login-username').value.trim();
    var p = el('login-password').value;
    var err = el('login-error');

    if (u === SITE.admin.username && p === SITE.admin.password) {
      safeSessionSet(SESSION_KEY, '1');
      err.textContent = '';
      showDashboard();
    } else {
      err.textContent = 'Incorrect username or password. (Demo: admin / fennel2026)';
      el('login-password').value = '';
      el('login-password').focus();
    }
  }

  function handleLogout() {
    safeSessionRemove(SESSION_KEY);
    showLogin();
  }

  /* ====================================================== DASHBOARD ====== */

  // Current filter/sort state for the table.
  var filters = { search: '', status: 'all', sort: 'created-desc' };

  /** Populate the status-filter dropdown once. */
  function buildStatusFilter() {
    var sel = el('status-filter');
    var opts = '<option value="all">All statuses</option>';
    SITE.booking.statuses.forEach(function (s) {
      opts += '<option value="' + s.id + '">' + UI.escapeHtml(s.label) + '</option>';
    });
    sel.innerHTML = opts;
  }

  /** Apply the active search/status/sort to all stored bookings. */
  function getFiltered() {
    var list = Store.getBookings();

    if (filters.status !== 'all') {
      list = list.filter(function (b) { return b.status === filters.status; });
    }

    if (filters.search) {
      var q = filters.search.toLowerCase();
      list = list.filter(function (b) {
        return [b.ref, b.ownerName, b.dogName, b.dogBreed, b.email, b.phone, b.serviceName]
          .join(' ').toLowerCase().indexOf(q) !== -1;
      });
    }

    list.sort(function (a, b) {
      if (filters.sort === 'date-asc') return (a.date + a.time).localeCompare(b.date + b.time);
      if (filters.sort === 'date-desc') return (b.date + b.time).localeCompare(a.date + a.time);
      return new Date(b.createdAt) - new Date(a.createdAt); // created-desc (default)
    });
    return list;
  }

  /** Headline KPI cards (computed from ALL bookings, not the filtered view). */
  function renderKpis() {
    var all = Store.getBookings();
    var today = todayISO();

    var pending = all.filter(function (b) { return b.status === 'pending'; }).length;
    var todays = all.filter(function (b) { return b.date === today && b.status !== 'cancelled'; }).length;
    // Revenue = everything not cancelled / no-show.
    var revenue = all.reduce(function (sum, b) {
      return (b.status === 'cancelled' || b.status === 'no-show') ? sum : sum + (b.price || 0);
    }, 0);

    var cards = [
      { icon: 'calendar', value: all.length, label: 'Total bookings' },
      { icon: 'clock', value: pending, label: 'Awaiting confirmation' },
      { icon: 'paw', value: todays, label: 'Appointments today' },
      { icon: 'pound', value: UI.money(revenue).replace('.00', ''), label: 'Projected revenue' },
    ];

    el('kpi-grid').innerHTML = cards.map(function (c) {
      return (
        '<div class="card kpi">' +
          '<div class="kpi__icon">' + UI.icon(c.icon, { size: 24 }) + '</div>' +
          '<div><div class="kpi__value">' + c.value + '</div><div class="kpi__label">' + c.label + '</div></div>' +
        '</div>'
      );
    }).join('');
  }

  /** The bookings table (or an empty / no-matches state). */
  function renderTable() {
    var host = el('table-host');
    var totalCount = Store.getBookings().length;
    var list = getFiltered();

    // Nothing stored at all → friendly empty state with a shortcut to demo data.
    if (totalCount === 0) {
      host.innerHTML =
        '<div class="card empty-state">' +
          '<svg class="logo-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false"><circle cx="13.5" cy="16" r="3.7" fill="currentColor"/><circle cx="24" cy="12" r="3.9" fill="#E3A857"/><circle cx="34.5" cy="16" r="3.7" fill="currentColor"/><path d="M24 18C30 23 31 32 24 40C17 32 18 23 24 18Z" fill="currentColor"/></svg>' +
          '<h3>No bookings yet</h3>' +
          '<p>When a visitor books through the website, it\'ll appear here.<br>Want to see how it looks with data?</p>' +
          '<button class="btn btn--primary" id="empty-sample">Load sample data</button>' +
        '</div>';
      el('empty-sample').addEventListener('click', seedSample);
      return;
    }

    // Stored bookings exist, but none match the current filters.
    if (list.length === 0) {
      host.innerHTML = '<div class="card empty-state"><h3>No matches</h3><p>No bookings match your search or filter. Try clearing them.</p></div>';
      return;
    }

    var rows = list.map(function (b) {
      var addOnCount = (b.addOns && b.addOns.length) ? ' · +' + b.addOns.length + ' extra' + (b.addOns.length > 1 ? 's' : '') : '';
      return (
        '<tr data-ref="' + UI.escapeHtml(b.ref) + '">' +
          '<td><div class="cell-ref">' + UI.escapeHtml(b.ref) + '</div></td>' +
          '<td>' + UI.escapeHtml(UI.formatDateShort(b.date)) + '<div class="cell-sub">' + UI.formatTime(b.time) + '</div></td>' +
          '<td>' + UI.escapeHtml(b.ownerName) + '<div class="cell-sub">' + UI.escapeHtml(b.phone) + '</div></td>' +
          '<td>' + UI.escapeHtml(b.dogName) + '<div class="cell-sub">' + UI.escapeHtml(b.dogBreed || '—') + '</div></td>' +
          '<td>' + UI.escapeHtml(b.serviceName) + '<div class="cell-sub">' + UI.escapeHtml((b.dogSizeLabel || '').split('(')[0].trim()) + addOnCount + '</div></td>' +
          '<td><strong>' + (b.price === null || b.price === undefined ? '—' : UI.money(b.price).replace('.00', '')) + '</strong></td>' +
          '<td>' + statusBadge(b.status) + '</td>' +
          '<td><div class="cell-actions">' +
            '<button class="icon-btn" data-action="view" title="View details" aria-label="View details">' + UI.icon('arrow', { size: 18 }) + '</button>' +
            '<button class="icon-btn icon-btn--danger" data-action="delete" title="Delete booking" aria-label="Delete booking">' + UI.icon('trash', { size: 18 }) + '</button>' +
          '</div></td>' +
        '</tr>'
      );
    }).join('');

    host.innerHTML =
      '<div class="table-wrap"><table class="bookings">' +
        '<thead><tr>' +
          '<th>Reference</th><th>When</th><th>Customer</th><th>Dog</th><th>Service</th><th>Price</th><th>Status</th><th></th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>' +
      '<p class="muted" style="margin-top:.8rem;font-size:.88rem;">Showing ' + list.length + ' of ' + totalCount + ' booking' + (totalCount === 1 ? '' : 's') + '. Tip: click a row to see full details.</p>';
  }

  function renderDashboard() {
    renderKpis();
    renderTable();
  }

  /* ------------------------------------------------------------- MODAL */

  var currentRef = null;
  var lastFocused = null; // element to restore focus to when the modal closes

  function openModal(ref) {
    var b = Store.getByRef(ref);
    if (!b) return;
    var alreadyOpen = el('modal-overlay').classList.contains('is-open');
    currentRef = ref;

    el('modal-title').textContent = b.dogName + ' · ' + b.serviceName;

    // dd() escapes its value BY DEFAULT. Pass isHtml=true only for values that
    // are already safe, pre-built HTML (the contact links, the "No notes" span).
    // Making "escaped" the default means a future field can't accidentally
    // become a stored-XSS sink in the dashboard.
    function dd(label, value, isHtml) {
      var v = isHtml ? value : UI.escapeHtml(value);
      return '<div><div class="dl">' + label + '</div><div class="dv">' + v + '</div></div>';
    }

    var addOns = (b.addOnNames && b.addOnNames.length) ? b.addOnNames.join(', ') : 'None';
    // Strip the tel: target to a safe character set (digits and +). NEVER inject
    // raw user input into an href — escape the visible text too.
    var telHref = (b.phone || '').replace(/[^0-9+]/g, '');
    var phoneLink = '<a href="tel:' + UI.escapeHtml(telHref) + '" style="color:var(--c-primary)">' + UI.escapeHtml(b.phone) + '</a>';
    var emailLink = '<a href="mailto:' + UI.escapeHtml(b.email) + '" style="color:var(--c-primary)">' + UI.escapeHtml(b.email) + '</a>';
    var notesCell = b.notes ? dd('Notes', b.notes) : dd('Notes', '<span class="muted">No notes</span>', true);

    // Status switcher: a button per status, current one disabled/highlighted.
    var statusButtons = SITE.booking.statuses.map(function (s) {
      var active = s.id === b.status;
      return '<button class="btn ' + (active ? 'btn--primary' : 'btn--secondary') + '" data-status="' + s.id + '"' + (active ? ' disabled' : '') + '>' + UI.escapeHtml(s.label) + '</button>';
    }).join('');

    el('modal-body').innerHTML =
      '<div style="margin-bottom:1rem;">' + statusBadge(b.status) + ' <span class="muted" style="font-size:.85rem;">Ref ' + UI.escapeHtml(b.ref) + '</span></div>' +
      '<div class="detail-grid">' +
        dd('Date', UI.formatDate(b.date)) +
        dd('Time', UI.formatTime(b.time) + ' (' + b.durationMins + ' min)') +
        dd('Owner', b.ownerName) +
        dd('Phone', phoneLink, true) +
        dd('Email', emailLink, true) +
        dd('Dog', b.dogName + (b.dogBreed ? ' (' + b.dogBreed + ')' : '')) +
        dd('Size', b.dogSizeLabel || '—') +
        dd('Service', b.serviceName) +
        dd('Extras', addOns) +
        dd('Est. price', b.price === null || b.price === undefined ? '—' : UI.money(b.price)) +
        '<div class="detail-full">' + notesCell + '</div>' +
        '<div class="detail-full">' + dd('Requested', new Date(b.createdAt).toLocaleString('en-GB')) + '</div>' +
      '</div>' +
      '<div class="dl">Update status</div>' +
      '<div class="status-actions">' + statusButtons + '</div>' +
      '<hr style="border:none;border-top:1px solid var(--c-border);margin:1.4rem 0;" />' +
      '<button class="btn btn--secondary" id="modal-delete" style="color:var(--c-danger);border-color:#eccac2;">' + UI.icon('trash', { size: 18 }) + ' Delete booking</button>';

    // Wire up the status buttons.
    Array.prototype.forEach.call(el('modal-body').querySelectorAll('[data-status]'), function (btn) {
      btn.addEventListener('click', function () { changeStatus(ref, btn.getAttribute('data-status')); });
    });
    el('modal-delete').addEventListener('click', function () { deleteBooking(ref); });

    // Remember the opener so focus can return to it; move focus into the dialog.
    // (Skip when merely refreshing an already-open modal after a status change.)
    if (!alreadyOpen) lastFocused = document.activeElement;
    el('modal-overlay').classList.add('is-open');
    if (!alreadyOpen) el('modal-close').focus();
  }

  function closeModal() {
    if (!el('modal-overlay').classList.contains('is-open')) return;
    el('modal-overlay').classList.remove('is-open');
    currentRef = null;
    // Return focus to whatever opened the modal (the table row's button).
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    lastFocused = null;
  }

  /** Return the focusable elements inside the modal (for the Tab focus-trap). */
  function modalFocusables() {
    return Array.prototype.slice.call(
      el('modal-overlay').querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter(function (n) { return !n.disabled && n.offsetParent !== null; });
  }

  /* --------------------------------------------------------- ACTIONS */

  function changeStatus(ref, statusId) {
    Store.updateBooking(ref, { status: statusId });
    renderDashboard();
    if (el('modal-overlay').classList.contains('is-open')) openModal(ref); // refresh the open modal
    UI.toast('Status updated to “' + statusMeta(statusId).label + '”');
  }

  function deleteBooking(ref) {
    if (!window.confirm('Delete this booking? This cannot be undone.')) return;
    Store.deleteBooking(ref);
    closeModal();
    renderDashboard();
    UI.toast('Booking deleted');
  }

  /* ------------------------------------------------------- CSV EXPORT */

  /** Wrap a value for CSV: stringify, neutralise formula injection, quote it. */
  function csvCell(value) {
    var s = (value === null || value === undefined) ? '' : String(value);
    // Spreadsheet formula-injection guard: a cell beginning with = + - @ (or a
    // tab/CR) is treated as a formula by Excel/Sheets. Prefix a single quote so
    // attacker-controlled fields (notes, names) stay inert text.
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    var list = getFiltered();
    if (!list.length) { UI.toast('Nothing to export', 'error'); return; }

    var headers = ['Reference', 'Requested', 'Status', 'Owner', 'Email', 'Phone', 'Dog', 'Breed', 'Size', 'Service', 'Add-ons', 'Date', 'Time', 'Duration (min)', 'Price (£)', 'Notes'];
    var rows = list.map(function (b) {
      return [
        b.ref, b.createdAt, statusMeta(b.status).label, b.ownerName, b.email, b.phone,
        b.dogName, b.dogBreed, b.dogSizeLabel, b.serviceName, (b.addOnNames || []).join('; '),
        b.date, b.time, b.durationMins, (b.price == null ? '' : b.price), b.notes,
      ].map(csvCell).join(',');
    });
    var csv = headers.map(csvCell).join(',') + '\n' + rows.join('\n');

    // Trigger a download using a temporary object URL. The leading ﻿ is a
    // UTF-8 BOM so Excel on Windows renders £ and accented characters correctly.
    var blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'fennel-and-fetch-bookings-' + todayISO() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    UI.toast('Exported ' + list.length + ' booking' + (list.length === 1 ? '' : 's') + ' to CSV');
  }

  /* ---------------------------------------------------- SAMPLE / CLEAR */

  /** "YYYY-MM-DD" for today + offset days. */
  function offsetISO(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  /** Populate the dashboard with a handful of believable bookings. */
  function seedSample() {
    var samples = [
      { ownerName: 'Hannah Whitfield', email: 'hannah.w@example.co.uk', phone: '07700 900482', dogName: 'Bella', dogBreed: 'Cockapoo', dogSize: 'small', service: 'full-groom', addOns: ['blueberry-facial'], date: offsetISO(2), time: '10:00', notes: 'Likes a teddy-bear trim. A little wriggly with the dryer.', status: 'confirmed' },
      { ownerName: 'Geoff Pearce', email: 'g.pearce@example.com', phone: '07700 900615', dogName: 'Murphy', dogBreed: 'Labrador', dogSize: 'large', service: 'bath-and-brush', addOns: [], date: offsetISO(1), time: '13:00', notes: 'Senior dog, stiff back legs — please take it slowly.', status: 'pending' },
      { ownerName: 'Priya Sharma', email: 'priya.sharma@example.co.uk', phone: '07700 900233', dogName: 'Coco', dogBreed: 'Miniature Schnauzer', dogSize: 'small', service: 'puppys-first-groom', addOns: ['nail-painting'], date: offsetISO(3), time: '11:30', notes: 'First ever groom — 16 weeks old.', status: 'pending' },
      { ownerName: 'Tom Bradley', email: 'tbradley@example.com', phone: '07700 900177', dogName: 'Alfie', dogBreed: 'Cavapoo', dogSize: 'medium', service: 'de-shedding-treatment', addOns: ['teeth-brushing'], date: offsetISO(5), time: '09:30', notes: '', status: 'confirmed' },
      { ownerName: 'Eleanor Hughes', email: 'ellie.hughes@example.co.uk', phone: '07700 900904', dogName: 'Daisy', dogBreed: 'Bichon Frise', dogSize: 'small', service: 'spa-pamper-package', addOns: ['nail-painting', 'teeth-brushing'], date: offsetISO(-4), time: '11:00', notes: 'Birthday pamper!', status: 'completed' },
      { ownerName: 'Marcus Reid', email: 'm.reid@example.com', phone: '07700 900688', dogName: 'Bruno', dogBreed: 'Boxer', dogSize: 'large', service: 'nail-clipping', addOns: [], date: offsetISO(-8), time: '15:00', notes: 'Didn\'t turn up — no answer on the phone.', status: 'no-show' },
    ];

    samples.forEach(function (s) {
      var svc = getService(s.service);
      var size = SITE.booking.dogSizes.filter(function (d) { return d.id === s.dogSize; })[0];
      // Work out the price + denormalise the display fields, exactly like a
      // real booking made through the form would store.
      var price = svc ? svc.pricing[s.dogSize] : 0;
      var addOnNames = [];
      s.addOns.forEach(function (id) {
        var a = SITE.booking.addOns.filter(function (x) { return x.id === id; })[0];
        if (a) { price += a.price; addOnNames.push(a.name); }
      });

      var saved = Store.addBooking({
        ownerName: s.ownerName, email: s.email, phone: s.phone,
        dogName: s.dogName, dogBreed: s.dogBreed, dogSize: s.dogSize,
        dogSizeLabel: size ? size.label : '',
        service: s.service, serviceName: svc ? svc.name : s.service, durationMins: svc ? svc.durationMins : 60,
        addOns: s.addOns, addOnNames: addOnNames,
        date: s.date, time: s.time, price: price, notes: s.notes,
      }, SITE.brand.refPrefix);

      // addBooking always starts as "pending"; set the sample's real status.
      if (saved && s.status !== 'pending') Store.updateBooking(saved.ref, { status: s.status });
    });

    renderDashboard();
    UI.toast('Loaded ' + samples.length + ' sample bookings');
  }

  function clearAll() {
    if (!Store.getBookings().length) { UI.toast('Nothing to clear', 'error'); return; }
    if (!window.confirm('Delete ALL bookings? This cannot be undone.')) return;
    Store.clearAll();
    closeModal();
    renderDashboard();
    UI.toast('All bookings cleared');
  }

  /* ------------------------------------------------------------- WIRING */

  function init() {
    buildStatusFilter();

    // Render the magnifying-glass icon inside the search box (the CSS reserves
    // the left padding for it).
    var searchWrap = document.querySelector('.toolbar .search');
    if (searchWrap) searchWrap.insertAdjacentHTML('afterbegin', UI.icon('search', { size: 18 }));

    // Auth
    el('login-form').addEventListener('submit', handleLogin);
    el('logout-btn').addEventListener('click', handleLogout);

    // Toolbar
    el('search-input').addEventListener('input', function (e) { filters.search = e.target.value.trim(); renderTable(); });
    el('status-filter').addEventListener('change', function (e) { filters.status = e.target.value; renderTable(); });
    el('sort-select').addEventListener('change', function (e) { filters.sort = e.target.value; renderTable(); });
    el('export-btn').addEventListener('click', exportCsv);
    el('sample-btn').addEventListener('click', seedSample);
    el('clear-btn').addEventListener('click', clearAll);

    // Table: row click opens the modal; the trash button deletes.
    el('table-host').addEventListener('click', function (e) {
      var deleteBtn = e.target.closest('[data-action="delete"]');
      var row = e.target.closest('tr[data-ref]');
      if (!row) return;
      var ref = row.getAttribute('data-ref');
      if (deleteBtn) { deleteBooking(ref); } else { openModal(ref); }
    });

    // Modal close interactions: button, click-outside, Escape.
    el('modal-close').innerHTML = UI.icon('close', { size: 22 });
    el('modal-close').addEventListener('click', closeModal);
    el('modal-overlay').addEventListener('click', function (e) { if (e.target === el('modal-overlay')) closeModal(); });
    // Keyboard handling only applies while the modal is open: Escape closes it,
    // and Tab is trapped so focus cycles within the dialog (not the page behind).
    document.addEventListener('keydown', function (e) {
      if (!el('modal-overlay').classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') {
        var f = modalFocusables();
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Decide which view to show.
    if (isAuthed()) showDashboard(); else showLogin();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
