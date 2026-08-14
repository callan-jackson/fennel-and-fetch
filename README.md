<p align="center">
  <img src="docs/logo.png" alt="Fennel &amp; Fetch" width="340">
</p>

# Fennel &amp; Fetch: Dog Grooming Studio Website

A fully responsive website for a (fictional) Brighton dog grooming studio, with
an **online booking system** and a **login-gated staff dashboard** (demo auth,
see the note below). It's all plain HTML, CSS and JavaScript: no frameworks, no
build step, no server required, so it runs anywhere static files can be hosted
(GitHub Pages, Netlify, or just by opening the files locally).

[![Home page](docs/screenshots/home.png)](https://callan-jackson.github.io/fennel-and-fetch/)

[![Booking flow](docs/screenshots/booking.png)](https://callan-jackson.github.io/fennel-and-fetch/book.html)

**🔗 Live demo:** <https://callan-jackson.github.io/fennel-and-fetch/>
&nbsp;·&nbsp; [Book an appointment](https://callan-jackson.github.io/fennel-and-fetch/book.html)
&nbsp;·&nbsp; [Staff dashboard](https://callan-jackson.github.io/fennel-and-fetch/admin.html) (demo login `admin` / `fennel2026`)

---

## ✨ What it does

**For visitors (no account needed):**
- A modern, warm marketing site: services & pricing, about, reviews, FAQ, opening hours and contact details.
- A 5-step **booking form**: pick a service, choose your dog's size, add optional extras, select a **real available date & time**, and submit. You get a booking reference on confirmation.
- The time-slot picker actually checks availability. It respects the studio's opening hours, a minimum 24-hour notice, each service's duration, and **won't offer a slot that's already taken** (the studio grooms one dog at a time).

**For staff (login required):**
- A **dashboard** at `admin.html`, behind a login screen.
- KPI cards (total bookings, awaiting confirmation, today's appointments, projected revenue).
- Search, filter by status, and sort the bookings.
- Click any booking for full details, **change its status** (pending → confirmed → completed / cancelled / no-show) or **delete** it.
- **Export** the current view to CSV.
- Load sample data / clear everything for easy demos.

---

## 🚀 Quick start

### Option A: view it locally
Because everything is static, you can simply open `index.html` in your browser.

> **Tip:** for the most reliable experience (some browsers are fussy about local
> files), serve it with a tiny local web server instead:
> ```bash
> # Python 3 (already on most Macs/Linux)
> python3 -m http.server 8000
> # then visit http://localhost:8000
> ```
> Or with Node: `npx serve` and open the URL it prints.

### Option B: publish it free with GitHub Pages
1. Push this folder to a GitHub repository (see below).
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Pick the **`main`** branch and the **`/ (root)`** folder, then **Save**.
5. Wait a minute, then your site is live at
   `https://<your-username>.github.io/<your-repo-name>/`

This repo is deployed exactly that way; you can see it running at
<https://callan-jackson.github.io/fennel-and-fetch/>. The booking form and admin
dashboard all work on the live site.

---

## 🔐 Admin login (demo)

Open `admin.html` and sign in with:

| Username | Password     |
|----------|--------------|
| `admin`  | `fennel2026` |

> ⚠️ **This is not real security.** Because this is a static, server-less site,
> the login is just a comparison that happens in your browser, and anyone could
> read the code to find it. It exists to *demonstrate* the staff experience. See
> [“How bookings are stored”](#-how-bookings-are-stored) for what you'd change to
> make it production-ready. You can change the demo credentials in
> [`js/config.js`](js/config.js).

---

## 💾 How bookings are stored

Bookings are saved in the browser's **`localStorage`**. This keeps the project
100% self-contained, with no database or backend to set up.

The important trade-off to understand: **`localStorage` is private to one browser
on one device.** A booking made on a visitor's phone is saved *on that phone*, so
it appears in the admin dashboard only when that same browser opens `admin.html`.
That's fine for a self-contained demo or portfolio piece, but it is the one
thing you'd replace to run this for a real business.

**To make it a true multi-device system,** swap the implementation inside
[`js/store.js`](js/store.js) (the single file that handles persistence) to read
and write from a hosted database/API, for example [Supabase](https://supabase.com)
or [Firebase](https://firebase.google.com), both of which have generous free tiers
and work directly from a static site. Every other file talks to bookings only
through the `Store` object, so nothing else needs to change.

---

## 🗂️ Project structure

```
.
├── index.html          # Landing page
├── book.html           # Booking form (no account needed)
├── admin.html          # Staff login + dashboard
├── 404.html            # Friendly not-found page
├── css/
│   └── styles.css      # All styling (design tokens at the top)
├── js/
│   ├── config.js       # ⭐ Single source of truth: all text, services, prices, hours, rules
│   ├── ui.js           # Shared helpers: icons, formatting, toasts, header/footer
│   ├── store.js        # Booking persistence (localStorage): the data layer
│   ├── main.js         # Landing page rendering + interactions
│   ├── booking.js      # Booking flow: slots, validation, confirmation
│   └── admin.js        # Dashboard: auth, table, filters, CSV export
└── assets/
    ├── favicon.svg
    └── social-card.svg
```

---

## 🎨 Making it your own

Almost everything is editable from one place, [`js/config.js`](js/config.js):

- **Business name, tagline, contact details, opening hours** live under `brand` and `content`.
- **All page copy** (hero, about, reviews, FAQ) sits under `content`.
- **Services, prices, durations, dog sizes, add-ons** are under `booking`.
- **Booking rules**: `slotIntervalMins`, `minLeadHours`, `maxAdvanceDays`.
- **Admin credentials** are under `admin`.

To **re-theme the colours**, edit the CSS custom properties at the top of
[`css/styles.css`](css/styles.css) (the `:root { … }` block).

---

## 🛠️ Built with

- **HTML5**: semantic, accessible markup (skip links, ARIA, keyboard-friendly).
- **CSS3**: custom properties, grid/flexbox, responsive from 320px up, subtle animations (with `prefers-reduced-motion` respected).
- **Vanilla JavaScript** with no dependencies and no build tools, organised into small, well-commented modules.

---

## 📋 Notes

- Fonts (Fraunces + Plus Jakarta Sans) load from Google Fonts; everything else is local.
- Designed mobile-first and tested down to small phone widths.
- All customer-entered text is HTML-escaped before display, and CSV exports are guarded against spreadsheet formula injection, to keep the staff dashboard safe.
