/* =============================================================================
 * config.js — Single source of truth for ALL site data
 * -----------------------------------------------------------------------------
 * Everything that might realistically change for a real business lives here:
 * brand details, every line of marketing copy, the services & prices, opening
 * hours, booking rules and the (demo) admin login. The HTML pages are kept
 * deliberately thin — most visible text and all the service/pricing data is
 * rendered from this object by the page scripts (main.js / booking.js /
 * admin.js). Edit values here and the whole site updates.
 *
 * It is published as a single global `window.SITE` so the other plain <script>
 * files can read it without any build step or module system.
 * ===========================================================================*/

window.SITE = {
  /* --- Brand identity -----------------------------------------------------
   * Name, tagline and the booking-reference prefix. (The colour palette lives
   * only in css/styles.css as CSS custom properties — it is not duplicated
   * here, so there is nothing to keep in sync.) */
  brand: {
    name: "Fennel & Fetch",
    shortName: "Fennel & Fetch",
    tagline: "Grooming with a gentle touch",
    refPrefix: "FF", // booking references look like FF-20260612-7K2Q
  },

  /* --- DEMO admin login ---------------------------------------------------
   * ⚠️  IMPORTANT — THIS IS NOT REAL SECURITY.
   * Because this is a static, server-less site, the "login" is just a string
   * comparison that happens in the visitor's browser. Anyone can read these
   * values by viewing the page source. It exists only to demonstrate the
   * admin experience (a gate + a dashboard). For a real business you would
   * move bookings to a hosted database and authenticate on a server.
   * The login screen openly shows these demo credentials on purpose. */
  admin: {
    username: "admin",
    password: "fennel2026",
  },

  /* --- Marketing copy -----------------------------------------------------
   * All the words shown across the public landing page. Rendered by main.js. */
  content: {
    hero: {
      eyebrow: "Brighton's gentle dog grooming studio",
      headline: "Grooming your dog will actually look forward to",
      subhead:
        "Calm, unhurried, one-to-one grooming in a snug Brighton studio. No cages, no queues, no stress — just a lovely few hours for your best friend.",
      ctaPrimary: "Book an appointment",
      ctaSecondary: "View our services",
      badges: ["Fully insured", "City & Guilds qualified", "Cage-free studio"],
    },

    stats: [
      { value: "9 yrs", label: "Grooming Brighton's dogs" },
      { value: "6,000+", label: "Happy dogs groomed" },
      { value: "4.9/5", label: "From 300+ reviews" },
      { value: "100%", label: "Cage-free, by appointment" },
    ],

    about: {
      heading: "A little studio built on patience and proper care",
      paragraphs: [
        "Fennel & Fetch began with a nervous rescue lurcher called Fennel, who shook from nose to tail at the very sight of a brush. I'd spent years grooming in busy high-street salons and knew there had to be a kinder way — quieter, slower, and built entirely around the dog in front of me. So in 2017 I opened a small studio just off Brighton seafront and never looked back.",
        "We groom one dog at a time, by appointment only. That means no barking crowds, no being shut in a cage waiting hours for a lift home, and all the time in the world to let a worried pup settle before we so much as pick up the clippers. It's grooming the way I always wished I could do it.",
        "Every dog that comes through our door is treated like one of our own — coaxed, complimented and sent home smelling gorgeous. Whether it's a first puppy trim or a senior who needs a gentle freshen-up, you're in safe, loving hands.",
      ],
      signature: "Maya Ellison, Founder & Lead Groomer",
    },

    // Each item's `icon` maps to an SVG in ui.js (UI.icon).
    whyUs: [
      { icon: "clock", title: "One dog at a time", body: "We only ever groom a single dog per appointment, so yours gets our full, unhurried attention from start to finish." },
      { icon: "heart", title: "Calm, cage-free studio", body: "No stacked crates or noisy dryers — just a quiet, softly-lit room where anxious dogs can relax and feel safe." },
      { icon: "leaf", title: "Kind, natural products", body: "We use gentle, plant-based shampoos chosen for sensitive skin, with fragrance-free options for the itchiest pups." },
      { icon: "scissors", title: "Breed-specific styling", body: "From cockapoo teddy trims to terrier hand-stripping, every cut is tailored to your dog's coat and your wishes." },
      { icon: "shield", title: "Fully insured & qualified", body: "City & Guilds trained, canine first-aid certified and fully insured, so you can hand over the lead with confidence." },
      { icon: "sparkles", title: "Honest, no-upsell pricing", body: "Clear quotes before we begin and a kind word at the end — never any pressure to add on extras you don't need." },
    ],

    process: [
      { step: "1", title: "Say hello", body: "Book online or give us a ring. We'll chat through your dog's coat, temperament and the look you're after." },
      { step: "2", title: "A gentle settle-in", body: "On the day, your pup gets a proper sniff around, a fuss and a treat or two before any grooming begins." },
      { step: "3", title: "Bath, dry & style", body: "A warm bath, careful drying and a breed-suited trim — all at your dog's pace, with breaks whenever they're needed." },
      { step: "4", title: "Home time", body: "We'll send a photo, talk you through how it went, and pop the next visit in the diary if you'd like." },
    ],

    testimonials: [
      { quote: "Maya is an absolute marvel with nervous dogs. Bella used to dread the groomer's and now she practically drags me to the door. The teddy trim is always spot on.", author: "Hannah Whitfield", detail: "Bella, Cockapoo", rating: 5 },
      { quote: "Our old boy gets anxious and stiff these days, but they took it so slowly and gently. He came home looking smart and, honestly, happier than he's been in ages.", author: "Geoff Pearce", detail: "Murphy, Labrador", rating: 5 },
      { quote: "First proper groom for our puppy and I couldn't have asked for a kinder introduction. They talked me through everything and sent the loveliest photo. Five stars.", author: "Priya Sharma", detail: "Coco, Miniature Schnauzer", rating: 5 },
      { quote: "His coat had got badly matted over winter and I was dreading being told off. Instead they were so reassuring and did a brilliant, careful job. Endlessly grateful.", author: "Tom Bradley", detail: "Alfie, Cavapoo", rating: 5 },
      { quote: "The one-dog-at-a-time thing makes such a difference. No frantic barking, no waiting around in a cage. Daisy is always calm when I pick her up. Wouldn't go anywhere else.", author: "Eleanor Hughes", detail: "Daisy, Bichon Frise", rating: 5 },
    ],

    faq: [
      { q: "My dog is nervous or has had a bad experience before. Can you help?", a: "Absolutely — it's exactly why we exist. We groom one dog at a time in a quiet, cage-free studio and never rush. For very anxious dogs we're happy to do a short, free meet-and-greet first so they can get used to us before any grooming happens." },
      { q: "How long does a grooming appointment take?", a: "Usually between one and a half and three hours, depending on your dog's size, coat and how settled they are. Because we only see one dog at a time, your pup is never left waiting around — the whole visit is just for them." },
      { q: "What happens if my dog's coat is matted?", a: "Please don't worry, and never feel embarrassed. For light matting we'll gently de-matt by hand where it's kind to do so. If matting is severe, the most humane option is usually a shorter clip, as brushing tight knots out can hurt — we'll always talk you through it first and never cause distress." },
      { q: "Do you need proof of vaccinations?", a: "Yes — for the safety of every dog in our care, we ask that your dog is up to date with their core vaccinations. Just bring the record book to your first visit, or send us a photo beforehand." },
      { q: "At what age can I bring my puppy?", a: "We love puppy first visits! We recommend booking once your puppy has finished their initial vaccination course, usually from around 12 to 16 weeks. The first appointment is a gentle, confidence-building introduction rather than a full groom." },
      { q: "How do I pay, and do I need to leave a deposit?", a: "We accept card, contactless and cash. For first appointments and longer groom slots we take a small deposit to secure your booking, which simply comes off the final price. We ask for 24 hours' notice if you need to rearrange." },
    ],

    contact: {
      phone: "01273 558040",
      email: "hello@fennelandfetch.co.uk",
      addressLines: ["Fennel & Fetch Grooming Studio", "14a Westbourne Mews", "Hove, Brighton", "BN3 5PL"],
      mapNote: "Tucked just off Church Road — free 30-minute loading bay outside, with pay-and-display parking on Westbourne Gardens a minute's walk away.",
      socials: [
        { network: "instagram", handle: "@fennelandfetch" },
        { network: "facebook", handle: "FennelAndFetchBrighton" },
      ],
    },

    // NOTE: the opening hours shown on the site are derived from the single
    // `booking.openingHours` list below (see renderContact() in main.js), so the
    // advertised hours and the bookable times can never disagree.

    footerBlurb:
      "Fennel & Fetch — a calm, cage-free grooming studio in Hove, where every dog is treated with a gentle touch and sent home happy.",
  },

  /* --- Booking engine configuration --------------------------------------
   * The data and rules that drive the booking page (book.html / booking.js)
   * and how prices/slots are calculated. */
  booking: {
    // Grooming services. `pricing` is by dog size (see dogSizes below).
    // `durationMins` is used to lay out the appointment and to prevent
    // overlapping bookings in the one-dog-at-a-time studio.
    services: [
      { id: "bath-and-brush", name: "Bath & Brush", description: "A gentle wash, blow-dry and thorough brush-out to leave your dog clean, fluffy and smelling lovely.", durationMins: 60, icon: "shower", popular: true, pricing: { small: 28, medium: 35, large: 45 } },
      { id: "full-groom", name: "Full Groom", description: "The complete package: bath, blow-dry, breed-specific clip or scissor finish, nails and a tidy of the face, feet and sanitary areas.", durationMins: 120, icon: "scissors", popular: true, pricing: { small: 48, medium: 60, large: 78 } },
      { id: "puppys-first-groom", name: "Puppy's First Groom", description: "A calm, unhurried introduction to grooming for pups under one year, building happy associations with the bath, dryer and clippers.", durationMins: 60, icon: "paw", popular: false, pricing: { small: 30, medium: 36, large: 42 } },
      { id: "de-shedding-treatment", name: "De-shedding Treatment", description: "A specialist bath, high-velocity blow-out and deep brush to remove loose undercoat and dramatically reduce shedding around the home.", durationMins: 90, icon: "brush", popular: false, pricing: { small: 40, medium: 52, large: 68 } },
      { id: "nail-clipping", name: "Nail Clipping", description: "A quick, careful trim of the nails to keep paws comfortable and healthy, with a smooth file finish.", durationMins: 30, icon: "clippers", popular: false, pricing: { small: 12, medium: 14, large: 16 } },
      { id: "hand-stripping", name: "Hand Stripping", description: "A traditional coat technique for wire-haired breeds, hand-plucking dead hair to preserve natural colour and texture.", durationMins: 120, icon: "hand", popular: false, pricing: { small: 55, medium: 70, large: 90 } },
      { id: "spa-pamper-package", name: "Spa & Pamper Package", description: "Our most indulgent treat: full groom plus a blueberry facial, hydrating mud mask, paw balm and a finishing spritz of cologne.", durationMins: 150, icon: "sparkles", popular: false, pricing: { small: 68, medium: 82, large: 102 } },
    ],

    // Optional extras the customer can tick on. Flat price regardless of size.
    addOns: [
      { id: "teeth-brushing", name: "Teeth Brushing", price: 6 },
      { id: "nail-painting", name: "Nail Painting", price: 8 },
      { id: "de-matting", name: "De-matting (per 15 mins)", price: 10 },
      { id: "blueberry-facial", name: "Blueberry Facial", price: 7 },
      { id: "anal-gland-expression", name: "Anal Gland Expression", price: 9 },
    ],

    // Dog size bands. `id` matches the keys inside each service's `pricing`.
    dogSizes: [
      { id: "small", label: "Small (up to 10kg)", note: "e.g. Dachshund, Yorkshire Terrier, Shih Tzu, Pug, Cavalier King Charles Spaniel" },
      { id: "medium", label: "Medium (10–25kg)", note: "e.g. Cocker Spaniel, Border Collie, Cockapoo, Beagle, Bulldog" },
      { id: "large", label: "Large (over 25kg)", note: "e.g. Labrador, Golden Retriever, German Shepherd, Doodle, Boxer" },
    ],

    // Machine-readable opening hours, keyed by JS day number (0 = Sunday).
    // Used to generate bookable time slots. Times are 24-hour "HH:MM".
    openingHours: [
      { day: 0, name: "Sunday", closed: true, open: "", close: "" },
      { day: 1, name: "Monday", closed: false, open: "09:00", close: "17:00" },
      { day: 2, name: "Tuesday", closed: false, open: "09:00", close: "17:00" },
      { day: 3, name: "Wednesday", closed: false, open: "09:00", close: "17:00" },
      { day: 4, name: "Thursday", closed: false, open: "09:00", close: "19:30" },
      { day: 5, name: "Friday", closed: false, open: "09:00", close: "17:00" },
      { day: 6, name: "Saturday", closed: false, open: "09:00", close: "14:00" },
    ],

    slotIntervalMins: 30, // appointments start on the hour / half hour
    minLeadHours: 24, // customers must book at least this far in advance
    maxAdvanceDays: 60, // ...and no further ahead than this

    // Booking lifecycle. `id` is stored on each booking; `color` drives the
    // status badge. The first status ("pending") is applied to new bookings.
    statuses: [
      { id: "pending", label: "Pending", color: "#F4A640" },
      { id: "confirmed", label: "Confirmed", color: "#3B82C4" },
      { id: "completed", label: "Completed", color: "#4F9D69" },
      { id: "cancelled", label: "Cancelled", color: "#D45B5B" },
      { id: "no-show", label: "No-show", color: "#8A8A8A" },
    ],
  },
};
