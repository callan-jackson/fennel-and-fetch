/* =============================================================================
 * ui.js — Small shared UI helpers used across every page
 * -----------------------------------------------------------------------------
 * A tiny "standard library" for the site: an inline-SVG icon set, safe HTML
 * escaping, money/date formatting and a lightweight toast notification. Keeping
 * these in one place avoids repeating the same code in main.js, booking.js and
 * admin.js. Published as `window.UI`.
 * ===========================================================================*/

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * Icon set
   * Each icon is a 24×24 stroke SVG (drawn with `currentColor` so it inherits
   * the surrounding text colour). Call UI.icon('paw') to get the markup.
   * Paths are intentionally simple/geometric to match the friendly brand.
   * ------------------------------------------------------------------------*/
  var ICONS = {
    // --- "Why us" + service icons ---
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    heart: '<path d="M12 20s-7-4.35-9.5-8.5C1 8.5 2.5 5 6 5c2 0 3.2 1.2 4 2.3C10.8 6.2 12 5 14 5c3.5 0 5 3.5 3.5 6.5C19 15.65 12 20 12 20z"/>',
    leaf: '<path d="M5 19c0-7 5-13 14-13 0 9-6 14-13 14"/><path d="M5 19c2-3 4-5 8-7"/>',
    scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 8l12 8"/><path d="M8 16L20 8"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path d="M9.5 12l1.8 1.8L15 10"/>',
    sparkles: '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z"/>',
    shower: '<path d="M4 13h16"/><path d="M6 13V8a4 4 0 0 1 8 0"/><path d="M14 8h3a3 3 0 0 1 3 3v2"/><path d="M8 17v2M12 17v3M16 17v2"/>',
    brush: '<path d="M4 20s1-4 4-4 4 2 4 2"/><path d="M14 14l6-6a2 2 0 0 0-3-3l-6 6"/><path d="M9 13l2 2"/>',
    paw: '<ellipse cx="12" cy="15.5" rx="4.5" ry="3.5"/><circle cx="6.5" cy="11" r="1.8"/><circle cx="17.5" cy="11" r="1.8"/><circle cx="9.5" cy="7.5" r="1.8"/><circle cx="14.5" cy="7.5" r="1.8"/>',
    clippers: '<rect x="9" y="3" width="6" height="9" rx="1.5"/><path d="M10 12v3a2 2 0 0 0 2 2 2 2 0 0 0 2-2v-3"/><path d="M12 17v4"/>',
    hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V6a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6 7s-6-2.5-6-6c0-1.5 1-2 1.5-1l1.5 2"/>',

    // --- UI / utility icons ---
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    pin: '<path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>',
    facebook: '<path d="M14 8h2V5h-2a3 3 0 0 0-3 3v2H9v3h2v6h3v-6h2.2l.8-3H14V8z"/>',
    star: '<path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    chevron: '<path d="M8 10l4 4 4-4"/>',
    arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 9h16M8 3v4M16 3v4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    trash: '<path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/>',
    pound: '<path d="M16 7c0-2-1.6-3.5-3.6-3.5C10.2 3.5 9 5 9 7.5V14M7 11h6M7 18h9c-1.5-1-2-2.4-2-4"/>',
  };

  /**
   * Return inline SVG markup for a named icon.
   * @param {string} name  key from ICONS
   * @param {Object} [opts]
   * @param {number} [opts.size=24]  width/height in px
   * @param {string} [opts.className]  extra CSS class(es)
   * @returns {string} SVG HTML (empty string if the name is unknown)
   */
  function icon(name, opts) {
    opts = opts || {};
    var body = ICONS[name];
    if (!body) return '';
    var size = opts.size || 24;
    var cls = opts.className ? ' class="' + opts.className + '"' : '';
    return (
      '<svg' + cls + ' width="' + size + '" height="' + size + '" viewBox="0 0 24 24" ' +
      'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>'
    );
  }

  /**
   * Escape a string so it is safe to drop into innerHTML. Prevents user-entered
   * booking details (names, notes, etc.) from being interpreted as HTML.
   * @param {*} value
   * @returns {string}
   */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Format a number of pounds as GBP currency, e.g. 48 -> "£48.00".
   * @param {number} amount
   * @returns {string}
   */
  function money(amount) {
    var n = Number(amount) || 0;
    return '£' + n.toFixed(2);
  }

  /**
   * Format an ISO date ("YYYY-MM-DD") as a friendly UK date,
   * e.g. "2026-06-12" -> "Friday 12 June 2026".
   * @param {string} isoDate
   * @returns {string}
   */
  function formatDate(isoDate) {
    if (!isoDate) return '';
    // Append T00:00 so the date is parsed in local time, not UTC (which can
    // shift the day backwards depending on the timezone).
    var d = new Date(isoDate + 'T00:00');
    if (isNaN(d)) return isoDate;
    return d.toLocaleDateString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  }

  /**
   * Compact date for tight spaces (e.g. table cells), e.g. "Fri 12 Jun".
   * @param {string} isoDate "YYYY-MM-DD"
   * @returns {string}
   */
  function formatDateShort(isoDate) {
    if (!isoDate) return '';
    var d = new Date(isoDate + 'T00:00');
    if (isNaN(d)) return isoDate;
    // Drop the comma en-GB inserts after the weekday so it stays compact.
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  }

  /**
   * Convert a 24-hour "HH:MM" to a friendly 12-hour label, e.g. "13:30" -> "1:30pm".
   * @param {string} time
   * @returns {string}
   */
  function formatTime(time) {
    if (!time) return '';
    var parts = time.split(':');
    var h = parseInt(parts[0], 10);
    var m = parts[1] || '00';
    var suffix = h >= 12 ? 'pm' : 'am';
    var h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ':' + m + suffix;
  }

  /* --------------------------------------------------------------------------
   * Toast notifications
   * A small message that slides in at the bottom-right then fades away. Used to
   * confirm admin actions ("Booking confirmed", "Exported CSV", etc.).
   * ------------------------------------------------------------------------*/
  function ensureToastHost() {
    var host = document.getElementById('toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toast-host';
      host.className = 'toast-host';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    return host;
  }

  /**
   * Show a transient toast message.
   * @param {string} message
   * @param {('success'|'error'|'info')} [type='success']
   */
  function toast(message, type) {
    var host = ensureToastHost();
    var el = document.createElement('div');
    el.className = 'toast toast--' + (type || 'success');
    el.innerHTML =
      '<span class="toast__icon">' + icon(type === 'error' ? 'close' : 'check', { size: 18 }) + '</span>' +
      '<span>' + escapeHtml(message) + '</span>';
    host.appendChild(el);
    // Trigger the slide-in on the next frame so the CSS transition runs.
    requestAnimationFrame(function () { el.classList.add('toast--show'); });
    // Remove after a few seconds.
    setTimeout(function () {
      el.classList.remove('toast--show');
      setTimeout(function () { el.remove(); }, 300);
    }, 3200);
  }

  /* --------------------------------------------------------------------------
   * Shared page chrome
   * The header (mobile menu + scroll shadow) and the dynamic footer details
   * appear on every page, so they live here and are called from each page's
   * script. Every lookup is guarded, so it's safe to call on a page that is
   * missing some of these elements.
   * ------------------------------------------------------------------------*/

  /** Wire up the mobile menu toggle and the sticky-header shadow on scroll. */
  function initHeader() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('main-nav');
    if (toggle && nav) {
      toggle.innerHTML = icon('menu', { size: 24 });
      var setOpen = function (open) {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        toggle.innerHTML = icon(open ? 'close' : 'menu', { size: 24 });
      };
      toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
      // Escape closes the open mobile menu and returns focus to the toggle.
      // (When closed, CSS sets the off-screen panel to visibility:hidden, so its
      // links are also removed from the keyboard tab order.)
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
      });
    }

    var header = document.getElementById('site-header');
    if (header) {
      var update = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
      update();
      window.addEventListener('scroll', update, { passive: true });
    }
  }

  /** Fill the footer's dynamic details (blurb, phone, email, address, copyright). */
  function fillFooter() {
    var SITE = window.SITE;
    if (!SITE) return;
    var ct = SITE.content.contact;
    var set = function (id, fn) { var node = document.getElementById(id); if (node) fn(node); };

    set('footer-blurb', function (n) { n.textContent = SITE.content.footerBlurb; });
    set('footer-phone', function (n) { n.textContent = ct.phone; n.href = 'tel:' + ct.phone.replace(/\s/g, ''); });
    set('footer-email', function (n) { n.textContent = ct.email; n.href = 'mailto:' + ct.email; });
    set('footer-address', function (n) { n.textContent = ct.addressLines.join(', '); });
    set('footer-copy', function (n) { n.textContent = '© ' + new Date().getFullYear() + ' ' + SITE.brand.name + '. All rights reserved.'; });
  }

  // Publish the helpers globally.
  window.UI = {
    icon: icon,
    escapeHtml: escapeHtml,
    money: money,
    formatDate: formatDate,
    formatDateShort: formatDateShort,
    formatTime: formatTime,
    toast: toast,
    initHeader: initHeader,
    fillFooter: fillFooter,
  };
})();
