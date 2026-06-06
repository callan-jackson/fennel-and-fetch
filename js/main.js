/* =============================================================================
 * main.js — Landing page (index.html)
 * -----------------------------------------------------------------------------
 * Renders all the data-driven sections (services, reviews, FAQ, hours, etc.)
 * from the single `window.SITE` config object, and wires up the interactive
 * bits: the mobile menu, the sticky-header shadow, the FAQ accordion and the
 * gentle "reveal on scroll" animations.
 *
 * Everything runs after the DOM is ready. Each render function targets one
 * element by id and is independent, so a change to one section can't break the
 * others.
 * ===========================================================================*/

(function () {
  'use strict';

  var SITE = window.SITE;
  var UI = window.UI;
  var C = SITE.content;

  /** Tiny helper: get an element by id (returns null if missing). */
  function el(id) { return document.getElementById(id); }

  /** Build the initials for an avatar, e.g. "Hannah Whitfield" -> "HW". */
  function initials(name) {
    return name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
  }

  /* ------------------------------------------------------------------ HERO */
  function renderHero() {
    // Trust chips under the hero CTAs.
    var badges = el('hero-badges');
    if (badges) {
      badges.innerHTML = C.hero.badges.map(function (b) {
        return '<li class="hero__badge">' + UI.icon('check', { size: 18 }) + UI.escapeHtml(b) + '</li>';
      }).join('');
    }
    // Two floating cards on the illustration, sourced from the stats so the
    // numbers stay consistent with the rest of the page.
    var cardA = el('hero-card-a');
    var cardB = el('hero-card-b');
    if (cardA) cardA.innerHTML = UI.icon('star', { size: 18 }) + '<span>' + UI.escapeHtml(C.stats[2].value) + ' rating</span>';
    if (cardB) cardB.innerHTML = UI.icon('heart', { size: 18 }) + '<span>' + UI.escapeHtml(C.stats[1].value) + ' dogs</span>';
  }

  /* ----------------------------------------------------------------- STATS */
  function renderStats() {
    var host = el('stats');
    if (!host) return;
    host.innerHTML = C.stats.map(function (s) {
      return (
        '<div class="stat">' +
          '<div class="stat__value">' + UI.escapeHtml(s.value) + '</div>' +
          '<div class="stat__label">' + UI.escapeHtml(s.label) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  /* -------------------------------------------------------------- SERVICES */
  function renderServices() {
    var host = el('services-grid');
    if (!host) return;
    host.innerHTML = SITE.booking.services.map(function (svc) {
      // Show a price range across the dog sizes (small -> large).
      var prices = [svc.pricing.small, svc.pricing.medium, svc.pricing.large];
      var min = Math.min.apply(null, prices);
      var max = Math.max.apply(null, prices);
      var priceText = min === max ? UI.money(min).replace('.00', '') : UI.money(min).replace('.00', '') + '–' + UI.money(max).replace('.00', '');
      return (
        '<article class="card service-card reveal">' +
          (svc.popular ? '<span class="tag-popular">Popular</span>' : '') +
          '<div class="service-card__icon">' + UI.icon(svc.icon, { size: 26 }) + '</div>' +
          '<h3>' + UI.escapeHtml(svc.name) + '</h3>' +
          '<p class="service-card__desc">' + UI.escapeHtml(svc.description) + '</p>' +
          '<div class="service-card__meta">' +
            '<div class="service-card__price">' + priceText + '<span>Small–Large</span></div>' +
            '<div class="service-card__time">' + UI.icon('clock', { size: 16 }) + (svc.durationMins) + ' min</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ---------------------------------------------------------------- WHY US */
  function renderWhyUs() {
    var host = el('whyus-grid');
    if (!host) return;
    host.innerHTML = C.whyUs.map(function (f) {
      return (
        '<article class="card feature reveal">' +
          '<div class="feature__icon">' + UI.icon(f.icon, { size: 24 }) + '</div>' +
          '<h3>' + UI.escapeHtml(f.title) + '</h3>' +
          '<p>' + UI.escapeHtml(f.body) + '</p>' +
        '</article>'
      );
    }).join('');
  }

  /* --------------------------------------------------------------- PROCESS */
  function renderProcess() {
    var host = el('process-grid');
    if (!host) return;
    host.innerHTML = C.process.map(function (p) {
      return (
        '<div class="process__step reveal">' +
          '<div class="process__num">' + UI.escapeHtml(p.step) + '</div>' +
          '<h3>' + UI.escapeHtml(p.title) + '</h3>' +
          '<p>' + UI.escapeHtml(p.body) + '</p>' +
        '</div>'
      );
    }).join('');
  }

  /* ----------------------------------------------------------------- ABOUT */
  function renderAbout() {
    if (el('about-heading')) el('about-heading').textContent = C.about.heading;
    if (el('about-body')) {
      el('about-body').innerHTML = C.about.paragraphs.map(function (p) {
        return '<p class="muted">' + UI.escapeHtml(p) + '</p>';
      }).join('');
    }
    if (el('about-signature')) el('about-signature').textContent = '— ' + C.about.signature;
  }

  /* ----------------------------------------------------------- TESTIMONIALS */
  function renderTestimonials() {
    var host = el('testimonials');
    if (!host) return;
    // Show the first three on the grid (a tidy single row on desktop).
    host.innerHTML = C.testimonials.slice(0, 3).map(function (t) {
      var stars = '';
      for (var i = 0; i < (t.rating || 5); i++) stars += UI.icon('star', { size: 18 });
      return (
        '<article class="card testimonial reveal">' +
          '<div class="testimonial__stars">' + stars + '</div>' +
          '<p class="testimonial__quote">“' + UI.escapeHtml(t.quote) + '”</p>' +
          '<div class="testimonial__author">' +
            '<div class="testimonial__avatar">' + UI.escapeHtml(initials(t.author)) + '</div>' +
            '<div>' +
              '<div class="testimonial__name">' + UI.escapeHtml(t.author) + '</div>' +
              '<div class="testimonial__detail">' + UI.escapeHtml(t.detail || '') + '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ------------------------------------------------------------------- FAQ */
  function renderFaq() {
    var host = el('faq-list');
    if (!host) return;
    host.innerHTML = C.faq.map(function (item, i) {
      return (
        '<div class="card faq__item reveal">' +
          '<button class="faq__q" aria-expanded="false" aria-controls="faq-a-' + i + '">' +
            '<span>' + UI.escapeHtml(item.q) + '</span>' + UI.icon('chevron', { size: 22 }) +
          '</button>' +
          // Start collapsed: inert + aria-hidden keep the clipped answer out of
          // the keyboard tab order and the accessibility tree until expanded.
          '<div class="faq__a" id="faq-a-' + i + '" inert aria-hidden="true">' +
            '<div class="faq__a-inner">' + UI.escapeHtml(item.a) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  /* --------------------------------------------------------------- CONTACT */
  function renderContact() {
    var ct = C.contact;

    // Contact details list (phone, email, address).
    var list = el('contact-list');
    if (list) {
      list.innerHTML =
        '<li><a href="tel:' + ct.phone.replace(/\s/g, '') + '">' +
          '<span class="ci-icon">' + UI.icon('phone', { size: 20 }) + '</span>' +
          '<span><span class="ci-label">Call us</span><span class="ci-value">' + UI.escapeHtml(ct.phone) + '</span></span></a></li>' +
        '<li><a href="mailto:' + UI.escapeHtml(ct.email) + '">' +
          '<span class="ci-icon">' + UI.icon('mail', { size: 20 }) + '</span>' +
          '<span><span class="ci-label">Email</span><span class="ci-value">' + UI.escapeHtml(ct.email) + '</span></span></a></li>' +
        '<li><div>' +
          '<span class="ci-icon">' + UI.icon('pin', { size: 20 }) + '</span>' +
          '<span><span class="ci-label">Find us</span><span class="ci-value">' + ct.addressLines.map(UI.escapeHtml).join(', ') + '</span></span></div></li>';
    }

    // Social links.
    var socials = el('socials');
    if (socials) {
      socials.innerHTML = ct.socials.map(function (s) {
        return '<a href="#" aria-label="' + UI.escapeHtml(s.network) + '" title="' + UI.escapeHtml(s.handle) + '">' + UI.icon(s.network, { size: 20 }) + '</a>';
      }).join('');
    }

    // Opening hours — derived from the single booking.openingHours source so
    // they always match the bookable times. Displayed Monday-first, with
    // today's row highlighted.
    var hours = el('hours-list');
    if (hours) {
      var todayDow = new Date().getDay(); // 0 = Sunday
      var oh = SITE.booking.openingHours;
      var mondayFirst = [1, 2, 3, 4, 5, 6, 0];
      hours.innerHTML = mondayFirst.map(function (dow) {
        var day = oh.filter(function (d) { return d.day === dow; })[0];
        if (!day) return '';
        var isToday = day.day === todayDow;
        var label = day.closed ? 'Closed' : UI.formatTime(day.open) + ' – ' + UI.formatTime(day.close);
        return (
          '<div class="hours-row' + (isToday ? ' is-today' : '') + '">' +
            '<span class="day">' + UI.escapeHtml(day.name) + (isToday ? ' · Today' : '') + '</span>' +
            '<span class="' + (day.closed ? 'closed' : '') + '">' + label + '</span>' +
          '</div>'
        );
      }).join('');
    }
    if (el('map-note')) el('map-note').innerHTML = UI.icon('pin', { size: 18 }) + '<span>' + UI.escapeHtml(ct.mapNote) + '</span>';
    // (The footer's dynamic details are filled by the shared UI.fillFooter().)
  }

  /* ----------------------------------------------------- INTERACTIONS */

  // FAQ accordion using event delegation (works for all items).
  function initFaqAccordion() {
    var list = el('faq-list');
    if (!list) return;
    list.addEventListener('click', function (e) {
      var btn = e.target.closest('.faq__q');
      if (!btn) return;
      var item = btn.closest('.faq__item');
      var answer = item.querySelector('.faq__a');
      var isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
      // Animate height: set to the content height when opening, 0 when closing.
      answer.style.maxHeight = isOpen ? answer.scrollHeight + 'px' : '0px';
      // Keep the a11y state in sync with the visual state.
      answer.toggleAttribute('inert', !isOpen);
      answer.setAttribute('aria-hidden', String(!isOpen));
    });
  }

  // Reveal-on-scroll: fade/slide elements in as they enter the viewport.
  //
  // Implemented with a plain scroll listener rather than IntersectionObserver.
  // IntersectionObserver proved unreliable on iOS Safari here (sections stayed
  // hidden), and because the elements start at opacity:0 that left content
  // permanently invisible. A scroll listener fires consistently everywhere, and
  // this version "fails open": any error, an old browser, or a reduced-motion
  // preference simply shows everything, and a safety timer guarantees content is
  // never left hidden.
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!items.length) return;

    var showAll = function () { items.forEach(function (el) { el.classList.add('is-visible'); }); };

    // Respect reduced-motion (and bail out safely if matchMedia is unavailable).
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        showAll();
        return;
      }
    } catch (e) { /* carry on */ }

    var pending = items.slice();
    var reveal = function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      pending = pending.filter(function (el) {
        // Reveal once the element's top edge is a little inside the viewport.
        if (el.getBoundingClientRect().top < vh - 30) { el.classList.add('is-visible'); return false; }
        return true;
      });
      if (!pending.length) {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      }
    };

    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { reveal(); ticking = false; });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    reveal(); // reveal whatever is above the fold straight away

    // Safety net: never leave content hidden. If the visitor hasn't scrolled
    // (so nothing more has been revealed) a few seconds in, just show it all.
    setTimeout(function () { if (pending.length) showAll(); }, 3000);
  }

  /* ------------------------------------------------------------------ INIT */
  function init() {
    renderHero();
    renderStats();
    renderServices();
    renderWhyUs();
    renderProcess();
    renderAbout();
    renderTestimonials();
    renderFaq();
    renderContact();

    UI.initHeader();   // shared: mobile menu + sticky-header shadow
    UI.fillFooter();   // shared: footer phone/email/address/copyright
    initFaqAccordion();
    // Reveal runs last so it observes the freshly-rendered cards too.
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
