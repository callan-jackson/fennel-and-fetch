/* =============================================================================
 * store.js — Booking data layer (demo build)
 * -----------------------------------------------------------------------------
 * This file is the single place that knows HOW bookings are stored. Every other
 * script (the public booking form, the admin dashboard) talks to bookings ONLY
 * through the `Store` object defined here. Keeping all persistence logic in one
 * module means we could later swap the localStorage implementation for a real
 * database/API without touching the rest of the site — just re-implement these
 * same methods.
 *
 * ⚠️  HOW STORAGE WORKS IN THIS DEMO
 * Bookings are saved in the browser's `localStorage`. localStorage is private to
 * a single browser on a single device, so a booking made on a visitor's phone is
 * NOT visible in the admin dashboard opened on a different computer. That is fine
 * for a self-contained showcase/portfolio piece, but it is the main thing you'd
 * replace with a hosted database to make this a true multi-device system.
 * ===========================================================================*/

(function () {
  'use strict';

  // The single localStorage key under which the whole bookings array is stored.
  // It is JSON-encoded on write and decoded on read.
  var STORAGE_KEY = 'gp_bookings_v1';

  /**
   * Read and parse the full bookings array from localStorage.
   * Returns an empty array if nothing is stored yet, or if the stored value is
   * somehow corrupted (so a bad value can never crash the page).
   * @returns {Array<Object>}
   */
  function readAll() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      // localStorage can be unavailable (private mode) or the JSON malformed.
      console.warn('Store: could not read bookings —', err);
      return [];
    }
  }

  /**
   * Serialise and write the full bookings array back to localStorage.
   * @param {Array<Object>} bookings
   * @returns {boolean} true on success, false if storage was unavailable/full
   */
  function writeAll(bookings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
      return true;
    } catch (err) {
      console.error('Store: could not save bookings —', err);
      return false;
    }
  }

  /**
   * Generate a human-friendly booking reference.
   * Format: PREFIX-YYYYMMDD-XXXX  (e.g. FF-20260612-7K2Q)
   * The date part is the APPOINTMENT date; the suffix is random. addBooking()
   * guarantees overall uniqueness by re-rolling on the rare clash.
   * @param {string} prefix   Short brand prefix, e.g. "FF"
   * @param {string} isoDate  Appointment date as "YYYY-MM-DD"
   * @returns {string}
   */
  function generateReference(prefix, isoDate) {
    var datePart = (isoDate || '').replace(/-/g, '').slice(0, 8) || 'XXXXXXXX';
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no easily-confused 0/O/1/I
    var suffix = '';
    for (var i = 0; i < 4; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return (prefix || 'FF') + '-' + datePart + '-' + suffix;
  }

  // ---------------------------------------------------------------------------
  // Public API — this is everything the rest of the site is allowed to use.
  // ---------------------------------------------------------------------------
  var Store = {
    /**
     * @returns {Array<Object>} every stored booking (newest first).
     */
    getBookings: function () {
      var bookings = readAll();
      // Sort newest-created first so the admin sees recent requests at the top.
      bookings.sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      return bookings;
    },

    /**
     * Find a single booking by its reference.
     * @param {string} ref
     * @returns {Object|null}
     */
    getByRef: function (ref) {
      var found = readAll().filter(function (b) { return b.ref === ref; });
      return found.length ? found[0] : null;
    },

    /**
     * All bookings for a given appointment date that are NOT cancelled.
     * Used to work out which time slots are already taken.
     * @param {string} isoDate "YYYY-MM-DD"
     * @returns {Array<Object>}
     */
    getActiveForDate: function (isoDate) {
      return readAll().filter(function (b) {
        return b.date === isoDate && b.status !== 'cancelled';
      });
    },

    /**
     * Is a specific date+time slot already booked (and not cancelled)?
     * @param {string} isoDate "YYYY-MM-DD"
     * @param {string} time    "HH:MM"
     * @returns {boolean}
     */
    isSlotTaken: function (isoDate, time) {
      return this.getActiveForDate(isoDate).some(function (b) {
        return b.time === time;
      });
    },

    /**
     * Create and persist a new booking.
     * Adds a unique reference, a created timestamp and an initial status, then
     * appends it to the stored list (getBookings() sorts newest-first on read).
     * @param {Object} data  Booking fields (owner, dog, service, date, time…)
     * @param {string} [refPrefix="FF"]
     * @returns {Object|null} the saved booking (incl. ref), or null on failure
     */
    addBooking: function (data, refPrefix) {
      var bookings = readAll();
      // Re-roll the reference on the (very rare) chance it already exists, so the
      // ref-keyed lookups can never match two bookings at once.
      var ref, attempts = 0;
      do {
        ref = generateReference(refPrefix, data.date);
        attempts++;
      } while (bookings.some(function (b) { return b.ref === ref; }) && attempts < 50);

      var booking = Object.assign({}, data, {
        ref: ref,
        createdAt: new Date().toISOString(),
        status: 'pending', // every new request starts life as "pending"
      });
      bookings.push(booking);
      return writeAll(bookings) ? booking : null;
    },

    /**
     * Patch fields on an existing booking (e.g. change its status).
     * @param {string} ref
     * @param {Object} patch  fields to overwrite
     * @returns {Object|null} the updated booking, or null if not found/failed
     */
    updateBooking: function (ref, patch) {
      var bookings = readAll();
      var updated = null;
      bookings = bookings.map(function (b) {
        if (b.ref !== ref) return b;
        updated = Object.assign({}, b, patch);
        return updated;
      });
      if (!updated) return null;
      return writeAll(bookings) ? updated : null;
    },

    /**
     * Permanently remove a booking.
     * @param {string} ref
     * @returns {boolean} true if a booking was removed
     */
    deleteBooking: function (ref) {
      var bookings = readAll();
      var next = bookings.filter(function (b) { return b.ref !== ref; });
      if (next.length === bookings.length) return false; // nothing matched
      return writeAll(next);
    },

    /**
     * Remove ALL bookings. Used by the admin "clear all" action.
     * @returns {boolean}
     */
    clearAll: function () {
      return writeAll([]);
    },

    // Exposed so the admin dashboard can reuse the exact same generator if needed.
    generateReference: generateReference,
  };

  // Publish onto the global namespace so classic <script> tags can use it.
  // (We deliberately avoid ES modules so the site also works when opened
  // straight from disk via file:// without a local server.)
  window.Store = Store;
})();
