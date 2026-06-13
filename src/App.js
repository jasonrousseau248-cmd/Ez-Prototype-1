/*
  EZ Prototype — local deployment requirements:
  - lucide-react   (npm i lucide-react)        ← icon library, already installed
  - tailwindcss    (installed separately)      ← all styling uses Tailwind utility classes
  Note: brand icons (Instagram, etc.) were removed from recent lucide-react versions —
  this file uses only core icons that exist across versions.
*/
import React, { useState, useMemo, useEffect, useRef } from "react";
import { Star, Heart, ChevronLeft, ChevronUp, ChevronDown, X, Search, SlidersHorizontal, Plus, Minus, Check, MessageCircle, ClipboardList, Home, Megaphone, PartyPopper, Settings, Trash2, Users, CreditCard, Lock, Link2, Share2, Send, UserPlus, AlertTriangle, Clock, Pencil, Bell, DollarSign, ChevronRight } from "lucide-react";

// ---------------- SESSION COLOR (rotates each app open) ----------------
const THEMES = [
  { name: "Blue",   main: "#2E6BFF", dark: "#1E4FD6", soft: "#EAF0FF", text: "#FFFFFF" },
  { name: "Purple", main: "#8B3DFF", dark: "#6C2BD9", soft: "#F3EBFF", text: "#FFFFFF" },
  { name: "Orange", main: "#FF5A1F", dark: "#D9430E", soft: "#FFEFE7", text: "#FFFFFF" },
  { name: "Yellow", main: "#FFB300", dark: "#A87400", soft: "#FFF6E0", text: "#1A1A2E" },
  { name: "Green",  main: "#00B870", dark: "#009159", soft: "#E4FBF1", text: "#FFFFFF" },
  { name: "Pink",   main: "#FF2D78", dark: "#D91A5F", soft: "#FFE9F1", text: "#FFFFFF" },
];

// ---------------- EVENT TYPES (25 · Birthday + Graduation live) ----------------
const EVENT_TYPES = [
  { e: "🎂", n: "Birthday Party", live: true },
  { e: "🎓", n: "Graduation Party", live: true },
  { e: "👶", n: "Baby Shower", live: true },
  { e: "🧒", n: "Kids Birthday Party", live: true },
  { e: "🎄", n: "Holiday Party", live: true },
  { e: "🍽️", n: "Dinner Party", live: true },
  { e: "🎀", n: "Gender Reveal", live: false },
  { e: "💐", n: "Bridal Shower", live: false },
  { e: "🥳", n: "Bachelorette / Bachelor", live: false },
  { e: "💍", n: "Wedding Reception", live: false },
  { e: "💞", n: "Anniversary Party", live: false },
  { e: "🎉", n: "Retirement Party", live: false },
  { e: "👑", n: "Sweet 16 / Quinceañera", live: false },
  { e: "👨‍👩‍👧", n: "Family Reunion", live: false },
  { e: "🎆", n: "New Year's Eve Party", live: false },
  { e: "💼", n: "Corporate Event", live: false },
  { e: "🤝", n: "Networking Event", live: false },
  { e: "🏢", n: "Company Holiday Party", live: false },
  { e: "🧗", n: "Team Building Event", live: false },
  { e: "💝", n: "Fundraiser / Charity", live: false },
  { e: "🎊", n: "Grand Opening", live: false },
  { e: "🏈", n: "Tailgate / Watch Party", live: false },
  { e: "🏊", n: "Pool Party", live: false },
  { e: "🏘️", n: "Block Party", live: false },
  { e: "✈️", n: "Farewell Party", live: false },
];

// ---------------- VENDOR TYPES (Top 20 + See More) ----------------
const LIVE_CATEGORIES = ["Venue", "Food & Drink", "Bakery", "Band / DJ"];
const QUANTITY_CATS = ["Food & Drink", "Bakery"];
const VENDOR_TYPES_COMING = [
  "Bartender / Mixologist", "Dessert & Drink Stations", "Entertainers & Performers", "Karaoke",
  "Photographer", "Videographer", "Photo Booth", "Event Decorator",
  "Balloon Artist", "Florist", "Lighting & Signage", "Kids Entertainment",
  "Tables, Chairs & Linens", "Tent & Canopy Rental", "AV Equipment", "Party Supply Rental",
];
const VENDOR_TYPES_MORE = [
  "Private Chef", "Caricature / Portrait Artist", "Waitstaff & Servers", "Security", "Luxury Restroom Trailer",
];

// ---------------- GUEST-COUNT-BASED BUDGET TIERS (guest cap 250) ----------------
function budgetOptionsFor(guests) {
  let tiers;
  if (guests <= 15) tiers = [[500, 1000], [1001, 2000], [2001, 3500], [3501, 5000], [5001, 7500], [7501, 10000], [10000, null]];
  else if (guests <= 49) tiers = [[1000, 2000], [2001, 3500], [3501, 5000], [5001, 7500], [7501, 10000], [10001, 15000], [15000, null]];
  else if (guests <= 99) tiers = [[2000, 3500], [3501, 5000], [5001, 7500], [7501, 10000], [10001, 15000], [15001, 20000], [20000, null]];
  else tiers = [[5000, 7500], [7501, 10000], [10001, 15000], [15001, 20000], [20001, 25000], [25000, null]]; // 100–250 guests
  const opts = tiers.map(([lo, hi]) => hi
    ? { label: `$${lo.toLocaleString()} – $${hi.toLocaleString()}`, max: hi }
    : { label: `$${lo.toLocaleString()}+`, max: Infinity });
  return [{ label: "Not sure yet", max: null }, ...opts];
}

const AREAS = ["Downtown", "The Heights", "Montrose", "Katy", "Sugar Land", "Pearland"];
const ALL = AREAS;
const MONTHS = [
  { name: "December", idx: 11, year: 2026 },
  { name: "January", idx: 0, year: 2027 },
  { name: "February", idx: 1, year: 2027 },
];
const MONTH_IDX = { Dec: 11, Jan: 0, Feb: 1 };
const yearFor = (d) => (/^(Jan|Feb)/.test(d || "") ? 2027 : 2026); // booking window: Dec 2026 → Feb 2027
const GUEST_PICKS = [10, 25, 50, 75, 100, 150, 200]; // 7 picks, "200+" label on the last
const MAX_EVENTS = 3;
const MAX_BLASTS = 3;
const DEPOSIT_RATE = 0.5;   // 50% due at booking, remainder due 14 days before the event
const CANCELLATION_POLICY_COPY = "Full refund if cancelled 15+ days out · 50% refund at 11–14 days · No refund within 10 days.";
const DEMO_PAYMENT_NOTICE = "This is a demo. No real payment will be processed and no booking will be confirmed.";
const CAT_BUDGET_CAP = 0.5; // single-category spend cap as a share of total budget
// ---------------- VENDOR SIDE (EZ for Business) ----------------
const EVENT_TYPE_DEFAULTS = {
  "Birthday Party":      ["Venue", "Food & Drink", "Bakery", "Band / DJ"],
  "Graduation Party":    ["Venue", "Food & Drink", "Bakery", "Band / DJ"],
  "Baby Shower":         ["Venue", "Food & Drink", "Bakery"],
  "Kids Birthday Party": ["Food & Drink", "Bakery", "Entertainers & Performers"],
  "Holiday Party":       ["Venue", "Food & Drink", "Bakery", "Band / DJ"],
  "Dinner Party":        ["Venue", "Food & Drink"],
};

const EVENT_AUTO = {
  "Birthday Party":      { label: "My Birthday Party", emoji: "🎂" },
  "Graduation Party":    { label: "My Grad Party", emoji: "🎓" },
  "Baby Shower":         { label: "My Baby Shower", emoji: "👶" },
  "Kids Birthday Party": { label: "My Kid's Birthday Party", emoji: "🎈" },
  "Holiday Party":       { label: "My Holiday Party", emoji: "🎄" },
  "Dinner Party":        { label: "My Dinner Party", emoji: "🍽️" },
};

const EZ_FEE_RATE = 0.09;       // 9% vendor-side platform fee
const HOST_FEE_RATE = 0.03;     // 3% host-side service fee
const grandOf = (t) => t + Math.round(t * HOST_FEE_RATE); // subtotal → fee-inclusive total
const VG = "#00B870";     // vendor accent green
const VNAVY = "#0F172A";  // vendor shell navy
const VCARD = "#1E293B";  // vendor card surface

// Four demo vendor personas — real vendors from the host-side VENDORS object
const VENDOR_PERSONAS = [
  {
    id: "f1", name: "Taco Tía Catering", category: "Food & Drink",
    emoji: "🌮", g: ["#f953c6", "#b91d73"],
    rating: 4.7, reviews: 218,
    bio: "Houston-born catering crew serving up authentic street tacos at parties, corporate events, and everything in between. Family recipes, fresh ingredients, and enough salsa to go around.",
    lastPayout: 1400,
    packages: [
      { n: "Street Taco Bar (25 ppl)", p: 350 },
      { n: "Taco + Agua Fresca Combo", p: 450 },
    ],
  },
  {
    id: "m3", name: "DJ Mike", category: "Band / DJ",
    emoji: "🎧", g: ["#4568dc", "#b06ab3"],
    rating: 4.8, reviews: 173,
    bio: "Houston's go-to DJ for birthdays, graduations, and everything in between. Known for reading the room and keeping the dance floor full all night. Premium sound and lighting included.",
    lastPayout: 850,
    packages: [
      { n: "Party Set (3 hrs)", p: 600 },
      { n: "Premium + Lights (4 hrs)", p: 850 },
    ],
  },
  {
    id: "b3", name: "Sweet Creations", category: "Bakery",
    emoji: "🎂", g: ["#a18cd1", "#fbc2eb"],
    rating: 4.9, reviews: 256,
    bio: "Custom celebration cakes crafted with love right here in Houston. Every cake is made to order — your vision, our artistry. We've been making birthdays unforgettable since 2014.",
    lastPayout: 1050,
    packages: [
      { n: "Custom Birthday Cake (20 sv)", p: 350 },
      { n: "Cake + Cupcake Tower", p: 475 },
    ],
  },
  {
    id: "v4", name: "Heights Social House", category: "Venue",
    emoji: "🥂", g: ["#f7971e", "#ffd200"],
    rating: 4.9, reviews: 204,
    bio: "Houston's favorite boutique event space in The Heights. Rooftop access, full bar, and a team that handles every detail. We've hosted thousands of celebrations — yours is next.",
    lastPayout: 2850,
    packages: [
      { n: "Main Lounge (up to 40)", p: 950 },
      { n: "Rooftop Add-on", p: 1450 },
    ],
  },
];

const CATEGORY_GROUP = {
  "Venue": "venue", "Tent & Canopy Rental": "venue", "Luxury Restroom Trailer": "venue",
  "Food & Drink": "food", "Bakery": "food", "Bartender / Mixologist": "food",
  "Dessert & Drink Stations": "food", "Private Chef": "food",
  "Band / DJ": "entertainment", "Karaoke": "entertainment",
  "Entertainers & Performers": "entertainment", "Kids Entertainment": "entertainment",
  "Photographer": "visual", "Videographer": "visual", "Photo Booth": "visual",
  "Florist": "visual", "Balloon Artist": "visual", "Event Decorator": "visual",
  "Lighting & Signage": "visual", "Caricature / Portrait Artist": "visual",
  "Tables, Chairs & Linens": "rental", "AV Equipment": "rental",
  "Party Supply Rental": "rental", "Waitstaff & Servers": "rental", "Security": "rental",
};

const GROUP_INTAKE = {
  food: [
    { key: "serveCount", label: "Guests served per standard order", placeholder: "e.g. 25" },
    { key: "dietary", label: "Dietary options available", placeholder: "e.g. Vegan, Gluten-Free, Halal" },
    { key: "deliveryRadius", label: "Delivery radius (miles)", placeholder: "e.g. 20" },
    { key: "leadTime", label: "Minimum lead time (days)", placeholder: "e.g. 3" },
  ],
  venue: [
    { key: "capacity", label: "Maximum guest capacity", placeholder: "e.g. 120" },
    { key: "setting", label: "Indoor / Outdoor / Both", placeholder: "e.g. Both" },
    { key: "parking", label: "Parking available", placeholder: "e.g. Free lot, 50 spaces" },
    { key: "address", label: "Venue address", placeholder: "e.g. 814 Yale St, Houston TX" },
  ],
  entertainment: [
    { key: "minDuration", label: "Minimum set duration (hrs)", placeholder: "e.g. 2" },
    { key: "equipment", label: "Equipment provided", placeholder: "e.g. Sound system, wireless mic" },
    { key: "guestMax", label: "Maximum guests you can serve", placeholder: "e.g. 150" },
    { key: "setupTime", label: "Setup time needed (mins)", placeholder: "e.g. 60" },
  ],
  visual: [
    { key: "deliverables", label: "What's included in your service", placeholder: "e.g. 200 edited photos, gallery link" },
    { key: "turnaround", label: "Delivery turnaround (days)", placeholder: "e.g. 7" },
    { key: "travelRadius", label: "Travel radius (miles)", placeholder: "e.g. 30" },
    { key: "equipment", label: "Equipment you bring", placeholder: "e.g. Full frame camera, 2 lenses" },
  ],
  rental: [
    { key: "inventory", label: "Inventory size / quantity available", placeholder: "e.g. 200 chairs, 20 tables" },
    { key: "setupIncluded", label: "Setup & teardown included?", placeholder: "e.g. Yes, included in price" },
    { key: "maxDuration", label: "Maximum rental duration (hrs)", placeholder: "e.g. 12" },
    { key: "deliveryRadius", label: "Delivery radius (miles)", placeholder: "e.g. 25" },
  ],
};

const genVendorBookings = (persona) => {
  const hostNames = ["Jasmine T.", "Priya S.", "Keisha B.", "Sofia G.", "Tanya W.", "Marcus D."];
  const eventTypes = ["🎂 Birthday Party", "🎓 Graduation Party", "🎉 Retirement Party", "👶 Baby Shower"];
  const areas = ["The Heights", "Montrose", "Katy", "Downtown", "Sugar Land"];
  const bookings = [];
  const count = 2 + Math.floor(Math.random() * 3); // 2–4 bookings
  for (let i = 0; i < count; i++) {
    const pkg = persona.packages[Math.floor(Math.random() * persona.packages.length)];
    const daysOut = 8 + Math.floor(Math.random() * 60);
    const eventDate = new Date(Date.now() + daysOut * 86400000);
    const gross = pkg.p;
    const net = Math.round(gross * (1 - EZ_FEE_RATE));
    bookings.push({
      id: `bk${i}`,
      hostName: hostNames[Math.floor(Math.random() * hostNames.length)],
      eventType: eventTypes[Math.floor(Math.random() * eventTypes.length)],
      area: areas[Math.floor(Math.random() * areas.length)],
      date: eventDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      dateObj: eventDate,
      daysOut,
      pkg: pkg.n,
      gross,
      net,
      depositPaid: true, // vendors are always paid before service — consistent with the EZ pitch
      time: "6:00 PM",
      address: "1234 Main St, Houston, TX",
      guests: Math.floor(Math.random() * 80) + 20,
      depositAmount: Math.round(gross * DEPOSIT_RATE * (1 - EZ_FEE_RATE)),
      balanceAmount: Math.round(gross * DEPOSIT_RATE * (1 - EZ_FEE_RATE)),
      balanceReleaseDate: new Date(eventDate.getTime() - 14 * 86400000)
        .toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    });
  }
  return bookings.sort((a, b) => a.daysOut - b.daysOut);
};

const genVendorStats = (persona) => {
  const bookings = genVendorBookings(persona);
  const monthlyBookings = 3 + Math.floor(Math.random() * 5);
  const monthlyGross = monthlyBookings * (persona.packages[0].p * (0.8 + Math.random() * 0.4));
  const monthlyNet = Math.round(monthlyGross * (1 - EZ_FEE_RATE));
  const lastMonthNet = Math.round(monthlyNet * (0.7 + Math.random() * 0.6));
  const profileViews = 40 + Math.floor(Math.random() * 120);
  return { bookings, monthlyBookings, monthlyNet, lastMonthNet, profileViews };
};

const PLANNING_SCREENS = ["coHostChoice", "coHostSetup", "qType", "qDate", "qWhere", "qGuests", "qBudget", "selector", "browse", "detail", "summary"];
const AUD_ACTIVE = "active"; // blast audience: Going + Pending
const AUD_ALL = "all";       // blast audience: Everyone, including Declined
const money = (n) => "$" + Math.round(n).toLocaleString();

// ---------------- EVENT TIMES (8:00 AM – 2:00 AM, 30-min steps) ----------------
const TIMES = (() => {
  const out = [];
  for (let h = 8; h <= 26; h++) {
    for (const m of [0, 30]) {
      if (h === 26 && m === 30) break;
      const hh = h % 24;
      const ampm = hh >= 12 ? "PM" : "AM";
      const h12 = hh % 12 === 0 ? 12 : hh % 12;
      out.push({ label: `${h12}:${m === 0 ? "00" : "30"} ${ampm}`, val: h * 60 + m });
    }
  }
  return out;
})();
// "2:00 PM – 5:30 PM" · "2:00 PM" if no end · "" if no start
const timeRange = (ev) => (ev?.startTime ? (ev.endTime ? `${ev.startTime.label} – ${ev.endTime.label}` : ev.startTime.label) : "");
// "Jun 11 at 3:15 PM" display from an ISO timestamp (host updates)
const fmtStamp = (iso) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

// ---------------- PAYMENT PLANS (demo rates) ----------------
const PLANS = [
  { months: 3, rate: 0.08 },
  { months: 6, rate: 0.12 },
  { months: 12, rate: 0.18 },
  { months: 24, rate: 0.24 },
];

// ---------------- FAKE GUEST NAME POOL ----------------
const GUEST_NAMES = [
  "Sarah M.", "James D.", "Maya P.", "Chris T.", "Aaliyah R.", "Devon W.",
  "Sofia G.", "Marcus B.", "Lena K.", "Tyler J.", "Priya S.", "Jordan F.",
];
const AVATAR_COLORS = ["#2E6BFF", "#8B3DFF", "#FF5A1F", "#00B870", "#FF2D78", "#FFB300"];
// Deterministic avatar (initials + color) for a co-host derived from their name
const coHostAvatar = (name) => ({
  initials: name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
  color: AVATAR_COLORS[(name.length + name.charCodeAt(0)) % AVATAR_COLORS.length],
});
const COHOST_REPLIES = ["Looks great! 🙌", "Love the venue pick!", "Should we add a photographer?", "On it! 🎉", "What's the budget looking like?"];

// Generates RSVP data scaled to the user's real guest count
function genGuestData(count) {
  const n = Math.max(1, count);
  const shownCount = Math.min(12, n);
  const STATUS_WEIGHTS = [
    ["going", 0.5], ["pending", 0.28], ["maybe", 0.12], ["declined", 0.1],
  ];
  const pickStatus = () => {
    let r = Math.random(), acc = 0;
    for (const [s, w] of STATUS_WEIGHTS) { acc += w; if (r <= acc) return s; }
    return "pending";
  };
  const named = GUEST_NAMES.slice(0, shownCount).map((name, i) => ({
    name, status: pickStatus(), color: AVATAR_COLORS[i % AVATAR_COLORS.length],
  }));
  let going, maybe, declined, pending;
  if (n <= 12) {
    // Small party: totals derived directly from the named list for perfect consistency
    going = named.filter((g) => g.status === "going").length;
    maybe = named.filter((g) => g.status === "maybe").length;
    declined = named.filter((g) => g.status === "declined").length;
    pending = named.filter((g) => g.status === "pending").length;
  } else {
    // Large party: realistic proportional spread
    going = Math.round(n * (0.45 + Math.random() * 0.15));
    maybe = Math.round(n * (0.05 + Math.random() * 0.07));
    declined = Math.round(n * (0.04 + Math.random() * 0.06));
    if (going + maybe + declined > n) { going = Math.max(0, n - maybe - declined); }
    pending = n - going - maybe - declined;
  }
  return { invited: n, going, maybe, declined, pending, named };
}

// ---------------- MOCK VENDORS (28 · tagged by area, all visible, smart-sorted) ----------------
const VENDORS = {
  "Venue": [
    { id: "v1", name: "Backyard Bliss Events", addr: "12234 Shadow Creek Pkwy, Pearland, TX 77584", areas: ["Katy", "Sugar Land", "Pearland"], rating: 4.6, reviews: 72, start: 450, e: "🎪", g: ["#f6d365", "#fda085"], sp: false, min: "Min. 10 guests", cap: "Best for 10–30 guests", dist: "11.2 mi",
      packages: [{ n: "Backyard Party Setup (up to 30)", p: 450 }, { n: "Setup + Teardown Crew", p: 600 }],
      promo: "Free string lights add-on", rev: { t: "They turned my backyard into a real venue. Guests thought we rented a hall!", a: "Keisha B." } },
    { id: "v2", name: "The Community Loft", addr: "2401 Fountain View Dr, Houston, TX 77057", areas: ["Downtown", "The Heights", "Montrose"], rating: 4.5, reviews: 58, start: 500, e: "🏠", g: ["#a1c4fd", "#c2e9fb"], sp: false, min: "Min. 15 guests", cap: "Best for 15–40 guests", dist: "3.4 mi",
      packages: [{ n: "Open Loft (up to 40)", p: 500 }, { n: "Loft + Kitchen Access", p: 650 }],
      promo: null, rev: { t: "Affordable, clean, and the natural light is amazing for photos.", a: "Dana R." } },
    { id: "v3", name: "Garden Hall Katy", addr: "23501 Cinco Ranch Blvd, Katy, TX 77494", areas: ["Katy", "Sugar Land", "Pearland"], rating: 4.6, reviews: 89, start: 850, e: "🌿", g: ["#11998e", "#38ef7d"], sp: true, min: "Min. 10 guests", cap: "Best for 25–60 guests", dist: "14.1 mi",
      packages: [{ n: "Garden Patio (up to 25)", p: 850 }, { n: "Hall + Patio (up to 60)", p: 1300 }],
      promo: null, rev: { t: "The garden is gorgeous for photos. Easy parking for all my guests.", a: "Denise W." } },
    { id: "v4", name: "Heights Social House", addr: "814 Yale St, Houston, TX 77007", areas: ["The Heights", "Montrose", "Downtown"], rating: 4.9, reviews: 204, start: 950, e: "🥂", g: ["#f7971e", "#ffd200"], sp: true, min: "$750 min spend", cap: "Best for 20–40 guests", dist: "4.8 mi",
      packages: [{ n: "Main Lounge (up to 40)", p: 950 }, { n: "Rooftop Add-on", p: 1450 }],
      promo: null, rev: { t: "Trendy spot, my friends keep asking where I found it. Booked again already.", a: "Kayla R." } },
    { id: "v5", name: "Bayou Terrace", addr: "3 Waterwall Dr, Houston, TX 77056", areas: ["Downtown", "Montrose", "The Heights"], rating: 4.7, reviews: 113, start: 1800, e: "🌅", g: ["#fc5c7d", "#6a82fb"], sp: false, min: "Min. 20 guests", cap: "Best for 30–50 guests", dist: "5.6 mi",
      packages: [{ n: "Terrace Evening (up to 50)", p: 1800 }, { n: "Full Terrace + Bar Space", p: 2600 }],
      promo: "Free setup on Sundays", rev: { t: "Sunset views over the bayou were stunning. Worth every penny.", a: "Tonya B." } },
    { id: "v6", name: "Sugar Land Pavilion", addr: "2277 Town Center Blvd, Sugar Land, TX 77479", areas: ["Sugar Land", "Katy", "Pearland"], rating: 4.8, reviews: 151, start: 1600, e: "⛲", g: ["#43cea2", "#185a9d"], sp: false, min: "Min. 25 guests", cap: "Best for 40–60 guests", dist: "16.8 mi",
      packages: [{ n: "Pavilion (up to 60)", p: 1600 }, { n: "Pavilion + Lawn", p: 2400 }],
      promo: null, rev: { t: "Spacious, elegant, and the staff coordinated everything with my caterer.", a: "Monica V." } },
    { id: "v7", name: "The Grand Astoria", addr: "1777 Walker St, Houston, TX 77010", areas: ["Downtown", "The Heights", "Montrose"], rating: 4.9, reviews: 262, start: 4000, e: "🏛️", g: ["#b993d6", "#8ca6db"], sp: true, min: "Min. 50 guests · $3,500 min", cap: "Best for 50–120 guests", dist: "2.9 mi",
      packages: [{ n: "Grand Ballroom (up to 120)", p: 4000 }, { n: "Ballroom + Valet & Staff", p: 5800 }],
      promo: null, rev: { t: "Pure luxury. The ballroom photos look like a magazine spread.", a: "Vanessa O." } },
    { id: "v8", name: "Estates at Cinco Ranch", addr: "26030 Cinco Ranch Blvd, Katy, TX 77494", areas: ["Katy", "Sugar Land", "Pearland"], rating: 4.8, reviews: 97, start: 3800, e: "🏰", g: ["#ffafbd", "#ffc3a0"], sp: false, min: "Min. 40 guests", cap: "Best for 40–100 guests", dist: "19.5 mi",
      packages: [{ n: "Estate Lawn & Hall (up to 100)", p: 3800 }, { n: "Full Estate Buyout", p: 6500 }],
      promo: "Complimentary champagne welcome", rev: { t: "Felt like a destination event without leaving Katy. Breathtaking.", a: "Sharice L." } },
  ],
  "Food & Drink": [
    { id: "f1", name: "Taco Tía Catering", areas: ALL, rating: 4.7, reviews: 218, start: 350, e: "🌮", g: ["#f953c6", "#b91d73"], sp: true, min: "Min. 15 guests", cap: "Any size gathering", dist: "3.1 mi", del: true,
      packages: [{ n: "Street Taco Bar (25 ppl)", p: 350 }, { n: "Taco + Agua Fresca Combo", p: 450 }],
      promo: "Free chips & salsa station", rev: { t: "Hot, fresh, and the salsa bar disappeared in minutes. Incredible value.", a: "Jasmine L." } },
    { id: "f2", name: "Smokin' Joe's BBQ Truck", areas: ["Katy", "Sugar Land", "Pearland"], rating: 4.6, reviews: 134, start: 400, e: "🚚", g: ["#c31432", "#240b36"], sp: false, min: "Min. 20 guests", cap: "Best for 20–60 guests", dist: "12.7 mi", del: true,
      packages: [{ n: "BBQ Truck On-Site (2 hrs)", p: 400 }, { n: "Plates for 30", p: 480 }],
      promo: null, rev: { t: "The truck pulling up was an event itself. Kids loved watching them work.", a: "Marcus D." } },
    { id: "f3", name: "Mama's Catering Co.", areas: ["Downtown", "The Heights", "Montrose"], rating: 4.9, reviews: 312, start: 750, e: "🫔", g: ["#ee9ca7", "#ffdde1"], sp: true, min: "Min. 15 guests", cap: "Best for 15–50 guests", dist: "3.8 mi", del: true,
      packages: [{ n: "Appetizer Spread (25 ppl)", p: 750 }, { n: "Taco Bar (25 ppl)", p: 900 }, { n: "Fajita Feast (25 ppl)", p: 1200 }],
      promo: "Free churro tray on $1,000+", rev: { t: "The taco bar was the hit of the party. Guests went back three times.", a: "Alicia M." } },
    { id: "f4", name: "H-Town BBQ Co.", areas: ["Katy", "Sugar Land", "Pearland", "Downtown"], rating: 4.7, reviews: 188, start: 1000, e: "🍖", g: ["#603813", "#b29f94"], sp: false, min: "Min. 20 guests", cap: "Best for 20–75 guests", dist: "7.5 mi", del: true,
      packages: [{ n: "Brisket & Sides (25 ppl)", p: 1000 }, { n: "Pitmaster Platter (25 ppl)", p: 1350 }],
      promo: null, rev: { t: "Real Texas brisket, arrived hot and on time. Zero leftovers.", a: "Marcus D." } },
    { id: "f5", name: "Casa Verde Catering", areas: ["The Heights", "Montrose", "Downtown"], rating: 4.8, reviews: 95, start: 1600, e: "🥗", g: ["#56ab2f", "#a8e063"], sp: false, min: "Min. 15 guests", cap: "Best for 15–40 guests", dist: "5.9 mi", del: true,
      packages: [{ n: "Garden Buffet (25 ppl)", p: 1600 }, { n: "Chef-Attended Stations", p: 2200 }],
      promo: null, rev: { t: "Fresh, beautiful presentation, and they handled my vegan guests perfectly.", a: "Priya S." } },
    { id: "f6", name: "Coastal Catering Co.", areas: ["Sugar Land", "Katy", "Pearland"], rating: 4.7, reviews: 88, start: 1500, e: "🦐", g: ["#2193b0", "#6dd5ed"], sp: false, min: "Min. 20 guests", cap: "Best for 20–60 guests", dist: "15.3 mi", del: true,
      packages: [{ n: "Gulf Coast Buffet (25 ppl)", p: 1500 }, { n: "Seafood Boil Experience", p: 2100 }],
      promo: "Free sweet tea & lemonade bar", rev: { t: "The seafood boil turned dinner into entertainment. Unforgettable.", a: "Renee J." } },
    { id: "f7", name: "Chef Amara Private Dining", areas: ALL, rating: 4.9, reviews: 76, start: 3200, e: "👩‍🍳", g: ["#141e30", "#243b55"], sp: true, min: "Min. 10 guests", cap: "Intimate dinners · 10–30 guests", dist: "6.0 mi", del: false,
      packages: [{ n: "Plated 3-Course (25 ppl)", p: 3200 }, { n: "Tasting Menu Experience", p: 4500 }],
      promo: null, rev: { t: "Restaurant-quality plates in my own venue. Guests are still talking about it.", a: "Whitney F." } },
  ],
  "Bakery": [
    { id: "b1", name: "Sprinkle Joy Cupcakes", areas: ALL, rating: 4.6, reviews: 142, start: 90, e: "🧁", g: ["#ff9a9e", "#fecfef"], sp: true, min: "Order 5+ days ahead", cap: "Treats for any size", dist: "4.2 mi", del: true,
      packages: [{ n: "Cupcake Party Pack (24)", p: 90 }, { n: "Cupcakes + Number Cake", p: 160 }],
      promo: null, rev: { t: "Adorable, delicious, and right on budget. The number cake was perfect.", a: "Tiana W." } },
    { id: "b2", name: "Pearland Sweets", areas: ["Pearland", "Sugar Land"], rating: 4.5, reviews: 67, start: 80, e: "🍪", g: ["#fceabb", "#f8b500"], sp: false, min: "Order 3+ days ahead", cap: "Best for 10–40 guests", dist: "13.9 mi", del: true,
      packages: [{ n: "Sheet Cake + Cookie Tray", p: 110 }],
      promo: "Free dozen cookies on $100+", rev: { t: "Neighborhood gem. The sheet cake fed everyone with leftovers to spare.", a: "Gloria P." } },
    { id: "b3", name: "Sweet Creations", areas: ["Downtown", "The Heights", "Montrose"], rating: 4.9, reviews: 256, start: 350, e: "🎂", g: ["#a18cd1", "#fbc2eb"], sp: true, min: "Order 7+ days ahead", cap: "Cakes for 10–50 guests", dist: "2.4 mi", del: true,
      packages: [{ n: "Custom Birthday Cake (20 sv)", p: 350 }, { n: "Cake + Cupcake Tower", p: 475 }],
      promo: "Free cake topper this month", rev: { t: "The custom cake looked exactly like the photo I sent. Tasted even better.", a: "Renee C." } },
    { id: "b4", name: "Sugar & Sprinkles", areas: ["Katy", "Sugar Land", "Pearland"], rating: 4.7, reviews: 142, start: 280, e: "🍰", g: ["#fbd3e9", "#bb377d"], sp: false, min: "Order 5+ days ahead", cap: "Best for 15–40 guests", dist: "8.0 mi", del: true,
      packages: [{ n: "Two-Tier Celebration Cake", p: 280 }, { n: "Cake + Treat Boxes (30)", p: 380 }],
      promo: null, rev: { t: "Adorable designs and they nailed the theme colors.", a: "Brittany H." } },
    { id: "b5", name: "Crumb Couture", areas: ["The Heights", "Montrose"], rating: 4.8, reviews: 77, start: 420, e: "🥐", g: ["#dd5e89", "#f7bb97"], sp: false, min: "Order 10+ days ahead", cap: "Best for 20–60 guests", dist: "6.6 mi", del: false,
      packages: [{ n: "Designer Cake (25 sv)", p: 420 }, { n: "Dessert Table Styling", p: 600 }],
      promo: null, rev: { t: "A literal work of art. People photographed the cake more than the birthday girl!", a: "Angela M." } },
    { id: "b6", name: "Bayou City Cakery", areas: ["Downtown", "Katy", "Sugar Land", "Pearland"], rating: 4.7, reviews: 109, start: 480, e: "🎨", g: ["#36d1dc", "#5b86e5"], sp: false, min: "Order 10+ days ahead", cap: "Best for 20–80 guests", dist: "9.1 mi", del: true,
      packages: [{ n: "Sculpted Theme Cake", p: 480 }, { n: "Cake + Grazing Dessert Bar", p: 650 }],
      promo: "Free delivery this month", rev: { t: "The sculpted cake matched our theme perfectly. True artists.", a: "Daniela Q." } },
    { id: "b7", name: "Maison Gâteau", areas: ALL, rating: 4.9, reviews: 88, start: 950, e: "✨", g: ["#c9d6ff", "#e2e2e2"], sp: true, min: "Order 14+ days ahead", cap: "Statement pieces · any size", dist: "5.0 mi", del: false,
      packages: [{ n: "Couture Cake (40 sv)", p: 950 }, { n: "Full Patisserie Display", p: 1600 }],
      promo: null, rev: { t: "French-trained pastry chef. The display table was the centerpiece of the night.", a: "Camille D." } },
  ],
  "Band / DJ": [
    { id: "m1", name: "DJ Breezy", areas: ALL, rating: 4.6, reviews: 121, start: 250, e: "🎶", g: ["#00c6ff", "#0072ff"], sp: false, min: "2 hr minimum", cap: "Parties up to 75 guests", dist: "6.1 mi",
      packages: [{ n: "Starter Set (2 hrs)", p: 250 }, { n: "Party Set (3 hrs)", p: 380 }],
      promo: null, rev: { t: "Brought the energy and kept it family-friendly. Smooth from start to finish.", a: "Devon H." } },
    { id: "m2", name: "DJ Luna", areas: ["Downtown", "The Heights", "Montrose"], rating: 4.9, reviews: 98, start: 350, e: "🌙", g: ["#7f00ff", "#e100ff"], sp: true, min: "2 hr minimum", cap: "Parties up to 100 guests", dist: "3.8 mi",
      packages: [{ n: "Starter Set (2 hrs)", p: 350 }, { n: "Full Night (4 hrs)", p: 700 }],
      promo: null, rev: { t: "Great with kids AND adults. Took every request with a smile.", a: "Felicia T." } },
    { id: "m3", name: "DJ Mike", areas: ["Katy", "Sugar Land", "Pearland", "Downtown"], rating: 4.8, reviews: 173, start: 600, e: "🎧", g: ["#4568dc", "#b06ab3"], sp: true, min: "2 hr minimum", cap: "Parties up to 150 guests", dist: "5.2 mi",
      packages: [{ n: "Party Set (3 hrs)", p: 600 }, { n: "Premium + Lights (4 hrs)", p: 850 }],
      promo: "Free extra hour on bookings 30+ days out", rev: { t: "Read the room perfectly. Dance floor never emptied.", a: "Carlos V." } },
    { id: "m4", name: "The Bayou Beats Band", areas: ["Downtown", "The Heights", "Montrose"], rating: 4.7, reviews: 64, start: 1100, e: "🎸", g: ["#ee0979", "#ff6a00"], sp: false, min: "3 hr minimum", cap: "Best for 30–100 guests", dist: "10.4 mi",
      packages: [{ n: "Live 4-Piece (3 hrs)", p: 1100 }, { n: "Band + DJ After-Set", p: 1500 }],
      promo: null, rev: { t: "Live music took the party to another level. Worth every penny.", a: "Sandra K." } },
    { id: "m5", name: "Sugar Land Strings", areas: ["Sugar Land", "Katy", "Pearland"], rating: 4.8, reviews: 52, start: 1000, e: "🎻", g: ["#834d9b", "#d04ed6"], sp: false, min: "2 hr minimum", cap: "Best for 20–80 guests", dist: "17.2 mi",
      packages: [{ n: "String Quartet (2 hrs)", p: 1000 }, { n: "Quartet + DJ Combo", p: 1400 }],
      promo: null, rev: { t: "Elegant touch for the dinner hour, then the DJ combo got everyone dancing.", a: "Mei C." } },
    { id: "m6", name: "Houston Soul Collective", areas: ALL, rating: 4.9, reviews: 83, start: 2500, e: "🎷", g: ["#1f4037", "#99f2c8"], sp: true, min: "3 hr minimum", cap: "Best for 50–200 guests", dist: "7.7 mi",
      packages: [{ n: "7-Piece Soul Band (3 hrs)", p: 2500 }, { n: "Full Production Show", p: 3800 }],
      promo: null, rev: { t: "Felt like a private concert. Guests said it was the best party they'd ever been to.", a: "Andre B." } },
  ],
};

const byQuality = (a, b) => b.rating - a.rating || b.reviews - a.reviews;

export default function EZApp() {
  const theme = useMemo(() => THEMES[Math.floor(Math.random() * THEMES.length)], []);
  const C = theme.main, CD = theme.dark, CS = theme.soft, CT = theme.text;

  // Randomized per-session inventory limits for quantity vendors (Food & Bakery)
  // One randomized drive time per vendor per session (Houston traffic model, 45 min cap)
  const driveTimes = useMemo(() => {
    const dt = {};
    Object.values(VENDORS).flat().forEach((v) => {
      const miles = parseFloat(v.dist) || 10;
      const raw = miles * (2.0 + Math.random() * 1.5) + (2 + Math.random() * 3);
      dt[v.id] = Math.min(45, Math.round(raw));
    });
    return dt;
  }, []);

  const stock = useMemo(() => {
    const s = {};
    QUANTITY_CATS.forEach((cat) => (VENDORS[cat] || []).forEach((v) => { s[v.id] = 3 + Math.floor(Math.random() * 6); }));
    return s;
  }, []);

  const [screen, setScreen] = useState("landing");
  const [event, setEvent] = useState({ type: "", month: null, date: "", startTime: null, endTime: null, area: "", guests: 25, budget: null, coHost: null });
  const [catOrder, setCatOrder] = useState([...LIVE_CATEGORIES]);
  const [selectedTypes, setSelectedTypes] = useState([...LIVE_CATEGORIES]);
  const [seeMore, setSeeMore] = useState(false);
  const [catIndex, setCatIndex] = useState(0);
  const [cart, setCart] = useState({});
  const [visited, setVisited] = useState([]);
  const [detailVendor, setDetailVendor] = useState(null);
  const [favVendors, setFavVendors] = useState([]);
  const [favCats, setFavCats] = useState([]);
  const [showFavCatsOnly, setShowFavCatsOnly] = useState(false);
  const [showFavVendorsOnly, setShowFavVendorsOnly] = useState(false);
  const [bookedEvents, setBookedEvents] = useState([]);
  const [folderIdx, setFolderIdx] = useState(0);
  const [folderTab, setFolderTab] = useState("main");
  const [guestCount, setGuestCount] = useState(25);
  // ---- guest count input state ----
  const [guestInput, setGuestInput] = useState("25");      // manual type-in field, mirrors guestCount
  const [guestMaxNote, setGuestMaxNote] = useState(false); // "Max 250 guests" gentle note
  // ---- add-to-the-party state ----
  const [addOnMode, setAddOnMode] = useState(false);       // browsing vendors for an already-booked event
  const [addOnFolderIdx, setAddOnFolderIdx] = useState(0); // which booked event is being added to
  const [addOnCart, setAddOnCart] = useState([]);          // array of { vendor, pkg, cat, qty }
  // ---- checkout & venue notice state ----
  const [payFull, setPayFull] = useState(false);           // checkout: 50% deposit vs pay in full
  const [venueAddOn, setVenueAddOn] = useState(null);      // venue vendor pending the mandatory notice
  // ---- venue alert state ----
  const [showVenueAlert, setShowVenueAlert] = useState(false); // mandatory vendor notice after venue add-on
  const [venueBlastText, setVenueBlastText] = useState("");
  // ---- EZ Cash state (account-level: persists across new events) ----
  const [ezBalance, setEzBalance] = useState(0);
  const [showEzLedger, setShowEzLedger] = useState(false);
  const [ezLedger, setEzLedger] = useState([]);       // { name, eventName, amount, timestamp, status }
  const [notifCount, setNotifCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifs, setNotifs] = useState([]);           // { msg, time }
  const [ezApplied, setEzApplied] = useState(0);      // EZ Cash applied on the payBalance screen this visit
  // ---- event address state ----
  const [eventAddress, setEventAddress] = useState("");
  const [addrTouched, setAddrTouched] = useState(false); // shows the red required hint after a blocked Confirm tap
  // ---- planning menu state ----
  const [planningResume, setPlanningResume] = useState(null); // { screen, catIndex, detailVendor } | null
  const [showPlanningMenu, setShowPlanningMenu] = useState(false);
  const [showProtoDisclaimer, setShowProtoDisclaimer] = useState(true); // once per session
  // ---- vendor side state (EZ for Business) ----
  const [vendorMode, setVendorMode] = useState(false);
  const [vendorScreen, setVendorScreen] = useState("vendorSignIn");
  const [vendorProfile, setVendorProfile] = useState(null);
  const [vendorSignupStep, setVendorSignupStep] = useState(1);
  const [vendorSignupData, setVendorSignupData] = useState({
    businessName: "", ownerName: "", phone: "", email: "",
    ein: "", license: "",
    yearsInBusiness: "", category: "",
    packages: [{ n: "", p: "" }],
    availability: { days: [], maxPerDay: 1 },
    intake: {}, openTime: "", closeTime: "",
    bio: "", deals: "",
  });
  const [vendorNotifs, setVendorNotifs] = useState([]);
  const [vendorNotifCount, setVendorNotifCount] = useState(0);
  const [showVendorNotifs, setShowVendorNotifs] = useState(false);
  const [vendorDashTab, setVendorDashTab] = useState("home");
  // ---- contributor flow state (per-event working state) ----
  const [showContributors, setShowContributors] = useState(false);
  const [showContributorDetail, setShowContributorDetail] = useState(null); // contributor | null
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestTarget, setRequestTarget] = useState(null);  // { guest, guestIdx }
  const [requestAmount, setRequestAmount] = useState("");
  const [confirmRefund, setConfirmRefund] = useState(null);  // contributor pending refund confirm
  // ---- co-host flow state ----
  const [coHostStep, setCoHostStep] = useState(1);        // 1 = permissions, 2 = invite
  const [coHostPermission, setCoHostPermission] = useState(null); // "view" | "full"
  // Post-booking co-host invite (inside the Event Folder)
  const [folderInviteStep, setFolderInviteStep] = useState(0); // 0 off · 1 access level · 2 invite method
  const [folderInvitePerm, setFolderInvitePerm] = useState(null);
  const [folderInviteName, setFolderInviteName] = useState("");
  const [folderInvitePhone, setFolderInvitePhone] = useState("");
  const [coHostInput, setCoHostInput] = useState("");     // name/phone typed by host
  const [folderCoHostMsg, setFolderCoHostMsg] = useState("");
  const [confirmRemoveCoHost, setConfirmRemoveCoHost] = useState(false);
  const [eventName, setEventName] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState(null);
  const [navHistory, setNavHistory] = useState([]);
  const browseScrollRef = useRef(null);
  // ---- checkout flow state ----
  const [showCheckoutWarning, setShowCheckoutWarning] = useState(false);
  const [pendingPay, setPendingPay] = useState("payment"); // which screen user was headed to
  const [cardChoice, setCardChoice] = useState("saved");   // "saved" | "new"
  const [selectedPlan, setSelectedPlan] = useState(null);  // months
  const [showInvite, setShowInvite] = useState(false);
  const [showGuestPreview, setShowGuestPreview] = useState(false);
  const [guestPreviewScreen, setGuestPreviewScreen] = useState(1); // 1–4
  const [guestSearch, setGuestSearch] = useState("");
  // ---- event time state ----
  const [timePicker, setTimePicker] = useState(null);      // null | "start" | "end"
  // ---- guest management state ----
  const [showAddGuest, setShowAddGuest] = useState(false);
  const [newGuestName, setNewGuestName] = useState("");
  const [editingGuest, setEditingGuest] = useState(null);  // index in guestList being renamed
  const [editName, setEditName] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(null); // index pending removal
  const [blastText, setBlastText] = useState("");
  const [blastAud, setBlastAud] = useState(AUD_ACTIVE);      // AUD_ACTIVE (going+pending) | AUD_ALL

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const ok = (msg) => setToast({ msg, type: "ok" });
  const err = (msg) => setToast({ msg, type: "error" });

  const activeCats = catOrder.filter((c) => selectedTypes.includes(c));
  const currentCat = activeCats[catIndex] || activeCats[0];

  // Reset scroll to top on every screen/category/detail change.
  // Layout uses min-h-screen so the WINDOW scrolls — reset it, plus the inner div as backup.
  // (Must live AFTER currentCat is declared.)
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (browseScrollRef.current) browseScrollRef.current.scrollTop = 0;
  }, [screen, currentCat, detailVendor]);

  const budget = event.budget;
  const eventAuto = EVENT_AUTO[event.type] || { label: `My ${event.type || "Party"}`, emoji: "🎉" };
  const eventEmoji = eventAuto.emoji;
  const autoName = `${eventAuto.label}${event.date ? ` · ${event.date}` : ""}`;
  // compact "Sep 14, 2:00 PM" context shown on questionnaire step labels after the date screen
  const stepContext = event.date && event.startTime ? ` · ${event.date}, ${event.startTime.label}` : "";

  // ---------- cart helpers ----------
  const catItems = (cat) => cart[cat] || [];
  const catTotal = (cat) => catItems(cat).reduce((s, x) => s + x.pkg.p * x.qty, 0);
  const cartTotal = Object.keys(cart).reduce((s, cat) => s + catTotal(cat), 0);
  // Per-person cost context — "per child" for kids parties, "per guest" everywhere else
  const guestsForCost = event.guests || 25;
  const isKidsParty = event.type === "Kids Birthday Party";
  const perPersonLabel = isKidsParty ? "per child" : "per guest";
  const perPersonCost = cartTotal > 0 && guestsForCost > 0 ? Math.round(cartTotal / guestsForCost) : null;
  const grandTotal = grandOf(cartTotal); // subtotal + 3% EZ service fee — base for ALL payment math
  const hostFee = grandTotal - cartTotal;
  const vendorQtyInCart = (cat, vendorId) => catItems(cat).filter((x) => x.vendor.id === vendorId).reduce((s, x) => s + x.qty, 0);
  const pkgQtyInCart = (cat, vendorId, pkgName) => catItems(cat).find((x) => x.vendor.id === vendorId && x.pkg.n === pkgName)?.qty || 0;

  const pickedCount = activeCats.filter((c) => catItems(c).length > 0).length;
  const progress = Math.min(99, Math.round((pickedCount / Math.max(activeCats.length, 1)) * 100));
  const unpickedCats = activeCats.filter((c) => catItems(c).length === 0);

  // ----- Smart default sort: sponsored → budget-friendly (quality) → everything else (quality) -----
  const sortedVendors = (cat) => {
    let inArea = (VENDORS[cat] || []).filter((v) => !event.area || v.areas.includes(event.area));
    if (showFavVendorsOnly) inArea = inArea.filter((v) => favVendors.includes(v.id));
    const sponsored = showFavVendorsOnly ? [] : inArea.filter((v) => v.sp).sort(byQuality).slice(0, 2);
    const rest = inArea.filter((v) => !sponsored.includes(v));
    const max = budget?.max;
    if (!max) return [...sponsored, ...rest.sort(byQuality)];
    const spentElsewhere = cartTotal - catTotal(cat);
    const remaining = max === Infinity ? Infinity : max - spentElsewhere;
    const isLastUnpicked = activeCats.filter((c) => c !== cat && catItems(c).length === 0).length === 0;
    const capLimit = isLastUnpicked || max === Infinity ? Infinity : max * CAT_BUDGET_CAP;
    const friendly = rest.filter((v) => v.start <= remaining && v.start <= capLimit).sort(byQuality);
    const others = rest.filter((v) => !friendly.includes(v)).sort(byQuality);
    return [...sponsored, ...friendly, ...others];
  };

  // ---------- history-aware navigation ----------
  const pushHistory = (fromScreen, fromCat) => {
    const s = fromScreen === "detail" ? "browse" : fromScreen;
    setNavHistory((h) => [...h, { screen: s, cat: fromCat }]);
  };

  const goBack = () => {
    if (navHistory.length === 0) return;
    const prev = navHistory[navHistory.length - 1];
    setNavHistory((h) => h.slice(0, -1));
    setDetailVendor(null);
    setShowFavVendorsOnly(false);
    if (prev.screen === "browse") {
      const idx = activeCats.indexOf(prev.cat);
      setCatIndex(idx >= 0 ? idx : 0);
      setScreen("browse");
    } else {
      setScreen(prev.screen);
    }
  };

  const goSummary = () => {
    pushHistory(screen, currentCat);
    setEventName((n) => n || autoName);
    setDetailVendor(null);
    setShowFavVendorsOnly(false);
    setScreen("summary");
  };

  const goBrowse = (cat, fromScreen) => {
    pushHistory(fromScreen || screen, currentCat);
    setCatIndex(activeCats.indexOf(cat));
    setDetailVendor(null);
    setShowFavVendorsOnly(false);
    setScreen("browse");
  };

  const nextUnfilledCat = () => {
    const i = activeCats.indexOf(currentCat);
    const rotated = [...activeCats.slice(i + 1), ...activeCats.slice(0, i)];
    return rotated.find((c) => catItems(c).length === 0) || null;
  };

  const markVisited = (cat) => {
    const nv = visited.includes(cat) ? visited : [...visited, cat];
    setVisited(nv);
    return nv;
  };

  const nicePickNext = () => {
    markVisited(currentCat);
    const next = nextUnfilledCat();
    if (next) goBrowse(next); else goSummary();
  };

  const skipForNow = () => {
    const nv = markVisited(currentCat);
    const i = activeCats.indexOf(currentCat);
    const rotated = [...activeCats.slice(i + 1), ...activeCats.slice(0, i)];
    const next = rotated.find((c) => catItems(c).length === 0 && !nv.includes(c));
    if (next) goBrowse(next); else goSummary();
  };

  // ---------- cart mutations ----------
  const setSingleVendor = (vendor, pkg) => {
    setCart((c) => ({ ...c, [currentCat]: [{ vendor, pkg, qty: 1 }] }));
    ok(`✓ ${currentCat} added!`);
  };

  const incrementItem = (vendor, pkg) => {
    const limit = stock[vendor.id] ?? 99;
    if (vendorQtyInCart(currentCat, vendor.id) >= limit) {
      err(`${vendor.name} is sold out for your date`);
      return;
    }
    setCart((c) => {
      const items = [...(c[currentCat] || [])];
      const idx = items.findIndex((x) => x.vendor.id === vendor.id && x.pkg.n === pkg.n);
      if (idx >= 0) items[idx] = { ...items[idx], qty: items[idx].qty + 1 };
      else items.push({ vendor, pkg, qty: 1 });
      return { ...c, [currentCat]: items };
    });
  };

  const decrementItem = (vendor, pkg) => {
    setCart((c) => {
      const items = [...(c[currentCat] || [])];
      const idx = items.findIndex((x) => x.vendor.id === vendor.id && x.pkg.n === pkg.n);
      if (idx < 0) return c;
      if (items[idx].qty <= 1) items.splice(idx, 1);
      else items[idx] = { ...items[idx], qty: items[idx].qty - 1 };
      return { ...c, [currentCat]: items };
    });
  };

  // ---------- skipped category handling ----------
  const removeCategory = (cat) => {
    setSelectedTypes((s) => s.filter((x) => x !== cat));
    ok(`${cat} removed from this event`);
  };

  const startCheckout = (kind) => {
    // kind: "payment" (pay now) or "plan"
    if (unpickedCats.length > 0) {
      setPendingPay(kind);
      setShowCheckoutWarning(true);
      return;
    }
    goPayScreen(kind);
  };

  const goPayScreen = (kind) => {
    pushHistory("summary", currentCat);
    setCardChoice("saved");
    setPayFull(false);
    setAddrTouched(false);
    if (kind === "plan") setSelectedPlan(null);
    setScreen(kind === "plan" ? "plan" : "payment");
  };

  const continueWithoutUnpicked = () => {
    setSelectedTypes((s) => s.filter((x) => !unpickedCats.includes(x)));
    setShowCheckoutWarning(false);
    goPayScreen(pendingPay);
  };

  const keepShopping = () => {
    const target = unpickedCats[0];
    setShowCheckoutWarning(false);
    if (target) goBrowse(target, "summary");
  };

  // ---------- booking ----------
  const pay = (planMonths, paidInFull = false) => {
    const plan = planMonths ? PLANS.find((p) => p.months === planMonths) : null;
    const gd = genGuestData(event.guests);
    const booked = {
      ...event,
      vendors: { ...cart },
      name: eventName.trim() || autoName,
      emoji: eventEmoji,
      total: cartTotal,
      guestData: gd,
      guestList: gd.named.map((g) => ({ ...g })),
      hostBlasts: [],
      vendorBlasts: [],
      contributors: [],
      coHost: event.coHost || null,
      coHostMessages: [],
      coHostActive: false,
      eventAddress: eventAddress.trim(),
      paidInFull: !!paidInFull,
      plan: plan ? {
        months: plan.months,
        monthly: (grandOf(cartTotal) * (1 + plan.rate)) / plan.months,
        totalWithInterest: grandOf(cartTotal) * (1 + plan.rate),
      } : null,
    };
    setBookedEvents((evts) => [...evts, booked]);
    setFolderIdx(bookedEvents.length);
    setNavHistory([]);
    setScreen("paid");
    setPlanningResume(null); // planning session complete — nothing to resume

    // Co-host "accepts" the invite 4–7s after booking (index captured pre-append)
    if (booked.coHost) scheduleCoHostAcceptance(bookedEvents.length, booked.coHost.name, booked.coHost.permission);
  };

  // Shared mock-acceptance — used by pay() and post-booking folder invites (captured index, never folderIdx closures)
  const scheduleCoHostAcceptance = (capturedIdx, coName, permission) => {
    const delay = 4000 + Math.random() * 3000;
      setTimeout(() => {
        const acceptedAt = new Date().toISOString();
        setBookedEvents((evts) => evts.map((e, i) => {
          if (i !== capturedIdx) return e;
          const openingMsgs = permission === "full"
            ? [
                { from: "cohost", text: `Just accepted your invite — let's make this party 🎉`, time: acceptedAt },
                { from: "cohost", text: `Checked out the vendor list — love the direction so far 👀`, time: new Date(new Date(acceptedAt).getTime() + 8000).toISOString() },
              ]
            : [
                { from: "cohost", text: `Just accepted your invite — excited to see how it comes together! 👀`, time: acceptedAt },
              ];
          return { ...e, coHostActive: true, coHostMessages: [...(e.coHostMessages || []), ...openingMsgs] };
        }));
        setNotifs((n) => [{ msg: `🤝 ${coName} accepted your Co-Host invite — they're in!`, time: acceptedAt }, ...n]);
        setNotifCount((c) => c + 1);
        ok(`🤝 ${coName} joined as Co-Host!`);
        // Full Access co-hosts start contributing: mock suggestion 6–10s after acceptance
        if (permission === "full") {
          setTimeout(() => {
            const suggTime = new Date().toISOString();
            setNotifs((n) => [{ msg: `✏️ ${coName} suggested Sweet Creations for your Bakery — check it out`, time: suggTime }, ...n]);
            setNotifCount((c) => c + 1);
          }, 6000 + Math.random() * 4000);
      }
    }, delay);
  };

  const deleteEvent = (idx) => {
    setBookedEvents((evts) => evts.filter((_, i) => i !== idx));
    setShowSettings(false);
  };

  const startNewEvent = () => {
    if (bookedEvents.length >= MAX_EVENTS) {
      err(`Event limit reached. You can plan up to ${MAX_EVENTS} events per session.`);
      return;
    }
    setShowGuestPreview(false); setGuestPreviewScreen(1);
    setEvent({ type: "", month: null, date: "", startTime: null, endTime: null, area: "", guests: 25, budget: null, coHost: null });
    setCatOrder([...LIVE_CATEGORIES]);
    setSelectedTypes([...LIVE_CATEGORIES]);
    setCatIndex(0); setCart({}); setVisited([]); setEventName(""); setSeeMore(false);
    setShowFavCatsOnly(false); setShowFavVendorsOnly(false);
    setGuestCount(25);
    setGuestInput("25"); setGuestMaxNote(false);
    setAddOnMode(false); setAddOnCart([]); setPayFull(false); setVenueAddOn(null);
    setShowContributors(false); setShowContributorDetail(null); setConfirmRefund(null);
    setShowRequestModal(false); setRequestTarget(null); setRequestAmount("");
    setEzApplied(0);
    setEventAddress(""); setAddrTouched(false);
    setPlanningResume(null); setShowPlanningMenu(false);
    // ezBalance, ezLedger, notifs, notifCount persist across events by design
    setShowVenueAlert(false); setVenueBlastText("");
    setNavHistory([]);
    setSelectedPlan(null); setCardChoice("saved"); setGuestSearch("");
    setTimePicker(null);
    setShowAddGuest(false); setNewGuestName(""); setEditingGuest(null); setConfirmRemove(null);
    setBlastText(""); setBlastAud(AUD_ACTIVE);
    setCoHostStep(1); setCoHostPermission(null); setCoHostInput("");
    setFolderCoHostMsg(""); setConfirmRemoveCoHost(false);
    setFolderInviteStep(0); setFolderInvitePerm(null); setFolderInviteName(""); setFolderInvitePhone("");
    setScreen("coHostChoice");
  };

  const daysUntil = (dateLabel) => {
    if (!dateLabel) return 23;
    const [mn, dd] = dateLabel.split(" ");
    const target = new Date(yearFor(dateLabel), MONTH_IDX[mn] ?? 11, +dd);
    return Math.max(0, Math.ceil((target - Date.now()) / 86400000));
  };

  const flatVendors = (ev) => {
    const seen = new Set(); const out = [];
    Object.entries(ev.vendors || {}).forEach(([cat, items]) => items.forEach((it) => {
      if (!seen.has(it.vendor.id)) { seen.add(it.vendor.id); out.push({ cat, vendor: it.vendor }); }
    }));
    return out;
  };

  const moveCat = (cat, dir) => {
    setCatOrder((order) => {
      const i = order.indexOf(cat);
      const j = i + dir;
      if (j < 0 || j >= order.length) return order;
      const next = [...order];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  // ---------- guest list management + host notification blasts ----------
  // Immutably updates the currently-open booked event
  const updateEvent = (fn) => setBookedEvents((evts) => evts.map((e, i) => (i === folderIdx ? fn(e) : e)));

  const addGuest = () => {
    const name = newGuestName.trim();
    if (!name) { err("Please enter a guest name"); return; }
    updateEvent((e) => ({
      ...e,
      guestList: [{ name, status: "pending", color: AVATAR_COLORS[(e.guestList?.length || 0) % AVATAR_COLORS.length] }, ...(e.guestList || [])],
      guestData: { ...e.guestData, invited: e.guestData.invited + 1, pending: e.guestData.pending + 1 },
      // new guest prepends, so every contributor's guest index shifts down by one
      // PROTOTYPE ONLY — guestIdx is a mock scaling pattern. Not intended for production. Replace with real invite + RSVP system.
      contributors: (e.contributors || []).map((c) => ({ ...c, guestIdx: c.guestIdx + 1 })),
    }));
    setNewGuestName("");
    setShowAddGuest(false);
    ok(`${name} added to the guest list ✓`);
  };

  const saveGuestName = (idx) => {
    const name = editName.trim();
    if (!name) { err("Guest name can't be empty"); return; }
    updateEvent((e) => ({ ...e, guestList: e.guestList.map((g, i) => (i === idx ? { ...g, name } : g)) }));
    setEditingGuest(null);
    ok("Guest updated ✓");
  };

  const removeGuestAt = (idx) => {
    updateEvent((e) => {
      const g = e.guestList[idx];
      if (!g) return e;
      return {
        ...e,
        guestList: e.guestList.filter((_, i) => i !== idx),
        guestData: { ...e.guestData, invited: Math.max(0, e.guestData.invited - 1), [g.status]: Math.max(0, e.guestData[g.status] - 1) },
        // drop the removed guest's contributor record; shift pointers above it
        contributors: (e.contributors || []).filter((c) => c.guestIdx !== idx).map((c) => (c.guestIdx > idx ? { ...c, guestIdx: c.guestIdx - 1 } : c)),
      };
    });
    setConfirmRemove(null);
    setEditingGuest(null);
    ok("Guest removed from the list");
  };

  const sendBlast = () => {
    const ev = bookedEvents[folderIdx];
    const msg = blastText.trim();
    if (!ev || !msg || (ev.hostBlasts?.length || 0) >= MAX_BLASTS) return;
    const counts = ev.guestData;
    const count = blastAud === AUD_ALL ? counts.invited : counts.going + counts.pending;
    updateEvent((e) => ({
      ...e,
      hostBlasts: [{ timestamp: new Date().toISOString(), audience: blastAud, count, message: msg }, ...(e.hostBlasts || [])],
    }));
    setBlastText("");
    ok(`✓ Update sent to ${count} guest${count === 1 ? "" : "s"}`);
  };

  // Opens an event folder with all guest-tab working state cleared
  const openFolder = (i) => {
    setFolderIdx(i); setFolderTab("main"); setGuestSearch("");
    setShowGuestPreview(false); setGuestPreviewScreen(1);
    setShowAddGuest(false); setNewGuestName(""); setEditingGuest(null); setConfirmRemove(null);
    setBlastText(""); setBlastAud(AUD_ACTIVE);
    setShowContributors(false); setShowContributorDetail(null); setConfirmRefund(null);
    setFolderCoHostMsg(""); setConfirmRemoveCoHost(false);
    setFolderInviteStep(0); setFolderInvitePerm(null); setFolderInviteName(""); setFolderInvitePhone("");
    setScreen("folder");
  };

  // ---------- guest count sync (manual input + slider + quick picks share one source of truth) ----------
  const syncGuestCount = (n) => {
    const v = Math.max(1, Math.min(250, n));
    setGuestCount(v);
    setGuestInput(String(v));
    setGuestMaxNote(v >= 250);
    setEvent({ ...event, guests: v, budget: null }); // budget tiers recalc on guest change (existing rule)
  };

  const onGuestType = (raw) => {
    const digits = raw.replace(/[^0-9]/g, ""); // numbers only — no letters, no decimals
    if (digits === "") {
      // Cleared field: show placeholder, big display keeps the last valid number
      setGuestInput("");
      setGuestMaxNote(false);
      return;
    }
    let n = parseInt(digits, 10);
    if (n > 250) { n = 250; setGuestMaxNote(true); } else setGuestMaxNote(n >= 250);
    if (n < 1) n = 1;
    setGuestInput(String(n));
    setGuestCount(n);
    setEvent({ ...event, guests: n, budget: null });
  };

  // ---------- "Add to the Party" — post-booking vendor additions ----------
  // Enters add-on browsing with the booked event's data pre-loaded. No questionnaire re-entry.
  const enterAddOn = (i) => {
    const ev = bookedEvents[i];
    if (!ev) return;
    setAddOnMode(true);
    setAddOnFolderIdx(i);
    setFolderIdx(i);
    setEvent({ type: ev.type, month: ev.month, date: ev.date, startTime: ev.startTime, endTime: ev.endTime, area: ev.area, guests: ev.guests, budget: ev.budget });
    setCatOrder([...LIVE_CATEGORIES]);
    setSelectedTypes([...LIVE_CATEGORIES]);
    setCatIndex(0);
    setCart({});
    setVisited([]);
    setDetailVendor(null);
    setShowFavVendorsOnly(false);
    setAddOnCart([]);
    setNavHistory([]);
    setScreen("selector");
  };

  const exitAddOn = () => {
    setAddOnMode(false);
    setAddOnCart([]);
    setFolderTab("main");
    setScreen("folder");
  };

  // ---------- multi-vendor add-on cart helpers ----------
  const addOnCartTotal = addOnCart.reduce((s, x) => s + x.pkg.p * x.qty, 0);

  const addOnQtyFor = (vendor, pkg) =>
    addOnCart.find((x) => x.vendor.id === vendor.id && x.pkg.n === pkg.n)?.qty || 0;

  const addToAddOnCart = (vendor, pkg, cat) => {
    setAddOnCart((prev) => {
      const idx = prev.findIndex((x) => x.vendor.id === vendor.id && x.pkg.n === pkg.n);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { vendor, pkg, cat, qty: 1 }];
    });
  };

  const removeFromAddOnCart = (vendor, pkg) => {
    setAddOnCart((prev) => {
      const idx = prev.findIndex((x) => x.vendor.id === vendor.id && x.pkg.n === pkg.n);
      if (idx < 0) return prev;
      const next = [...prev];
      if (next[idx].qty <= 1) next.splice(idx, 1);
      else next[idx] = { ...next[idx], qty: next[idx].qty - 1 };
      return next;
    });
  };

  // Non-qty categories (Venue, Band/DJ): tap adds once and keeps the user browsing
  const addSingleAddOn = (vendor, pkg) => {
    if (addOnQtyFor(vendor, pkg) > 0) { ok(`${vendor.name} is already in your add-ons ✓`); return; }
    addToAddOnCart(vendor, pkg, currentCat);
    ok(`✓ ${vendor.name} added — keep browsing or review your cart`);
  };

  // Qty categories (Food & Bakery): steppers honor each vendor's per-date inventory limit
  const incAddOn = (v, p) => {
    const limit = stock[v.id] ?? 99;
    const vendorTotal = addOnCart.filter((x) => x.vendor.id === v.id).reduce((s, x) => s + x.qty, 0);
    if (vendorTotal >= limit) { err(`${v.name} is sold out for your date`); return; }
    addToAddOnCart(v, p, currentCat);
  };

  const decAddOn = (v, p) => removeFromAddOnCart(v, p);

  // Books every add-on in one transaction (full price × qty, paid immediately).
  // loops the whole cart; a Venue ANYWHERE in it triggers the mandatory vendor notice.
  const confirmAddOn = () => {
    if (!addOnCart.length) return;
    const hasVenue = addOnCart.some((ac) => ac.cat === "Venue");
    const total = addOnCartTotal;
    setBookedEvents((evts) => evts.map((e, i) => {
      if (i !== addOnFolderIdx) return e;
      const updated = { ...e, vendors: { ...e.vendors } };
      addOnCart.forEach((ac) => {
        updated.vendors[ac.cat] = [...(updated.vendors[ac.cat] || []), { vendor: ac.vendor, pkg: ac.pkg, qty: ac.qty }];
      });
      updated.total = e.total + total;
      return updated;
    }));
    const count = addOnCart.length;
    ok(`✓ ${count} vendor${count > 1 ? "s" : ""} added to your event!`);
    if (hasVenue) {
      const ev = bookedEvents[addOnFolderIdx];
      const venueItem = addOnCart.find((ac) => ac.cat === "Venue");
      setVenueAddOn(venueItem.vendor);
      setVenueBlastText(`Hi! Quick update — my ${ev?.name} has a new venue: ${venueItem.vendor.name}. Please confirm you received this update and have the correct address. Thank you!`);
      setAddOnCart([]);
      setShowVenueAlert(true);
    } else {
      setAddOnCart([]);
      setAddOnMode(false);
      setFolderIdx(addOnFolderIdx);
      setFolderTab("main");
      setScreen("folder");
    }
  };

  // system-required vendor notice — does NOT touch the 3-update guest quota
  const sendVenueBlast = () => {
    const ev = bookedEvents[addOnFolderIdx];
    const others = ev ? flatVendors(ev).filter(({ vendor }) => vendor.id !== venueAddOn?.id) : [];
    const n = others.length;
    setBookedEvents((evts) => evts.map((e, i) => (i === addOnFolderIdx
      ? { ...e, vendorBlasts: [...(e.vendorBlasts || []), { timestamp: new Date().toISOString(), message: venueBlastText.trim(), vendorCount: n }] }
      : e)));
    ok(`✓ Update sent to ${n} vendor${n === 1 ? "" : "s"}`);
    setShowVenueAlert(false);
    setVenueBlastText("");
    setVenueAddOn(null);
    setAddOnMode(false);
    setAddOnCart([]);
    setFolderIdx(addOnFolderIdx);
    setFolderTab("status");
    setScreen("folder");
  };

  // ---------- EZ Cash: guest contribution requests ----------
  // ~60% of requests auto-resolve as paid after 3–5s; the rest stay pending.
  // capturedIdx + the requestedAt match key are taken at call time to avoid
  // stale-closure bugs (folderIdx can change, guest indexes can shift).
  // PROTOTYPE ONLY — EZ Cash ledger is placeholder data. Not intended for production. Replace with real ledger on fintech partner rails.
  const scheduleAutoResolve = (contrib, capturedIdx, evName) => {
    const delay = 3000 + Math.random() * 2000;
    setTimeout(() => {
      const paidAt = new Date().toISOString();
      setBookedEvents((evts) => evts.map((e, i) => {
        if (i !== capturedIdx) return e;
        return {
          ...e,
          contributors: (e.contributors || []).map((c) =>
            c.requestedAt === contrib.requestedAt && c.name === contrib.name
              ? { ...c, status: "paid", paidAmount: c.requestedAmount, paidAt }
              : c
          ),
        };
      }));
      setEzBalance((b) => b + contrib.requestedAmount);
      setEzLedger((l) => [{ name: contrib.name, eventName: evName, amount: contrib.requestedAmount, timestamp: paidAt, status: "paid" }, ...l]);
      setNotifs((n) => [{ msg: `💰 ${contrib.name} paid $${contrib.requestedAmount} — added to your EZ Cash`, time: paidAt }, ...n]);
      setNotifCount((c) => c + 1);
      ok(`💰 ${contrib.name} paid $${contrib.requestedAmount} — added to your EZ Cash!`);
    }, delay);
  };

  const sendMoneyRequest = () => {
    const ev = bookedEvents[folderIdx];
    const amt = +requestAmount;
    if (!ev || !requestTarget || !(amt > 0)) return;
    const contrib = {
      guestIdx: requestTarget.guestIdx,
      name: requestTarget.guest.name,
      color: requestTarget.guest.color,
      requestedAmount: amt,
      requestedAt: new Date().toISOString(),
      status: "pending",
      paidAmount: null,
      paidAt: null,
    };
    updateEvent((e) => ({ ...e, contributors: [...(e.contributors || []), contrib] }));
    ok(`✓ Request sent to ${contrib.name}`);
    setNotifs((n) => [{ msg: `💰 Payment request sent to ${contrib.name} · $${amt}`, time: new Date().toISOString() }, ...n]);
    setNotifCount((c) => c + 1);
    if (Math.random() < 0.6) scheduleAutoResolve(contrib, folderIdx, ev.name);
    setShowRequestModal(false);
    setRequestAmount("");
    setRequestTarget(null);
  };

  // EZ Cash → outstanding deposit balance: clears the first coverable 50%-deposit event
  const applyEzCashToBalance = () => {
    const i = bookedEvents.findIndex((e) => !e.paidInFull && !e.plan && grandOf(e.total) * DEPOSIT_RATE <= ezBalance);
    if (i < 0) return;
    const owed = grandOf(bookedEvents[i].total) * DEPOSIT_RATE;
    setBookedEvents((evts) => evts.map((e, idx) => (idx === i ? { ...e, paidInFull: true } : e)));
    setEzBalance((b) => b - owed);
    ok("✓ Balance paid from EZ Cash! Vendor additions unlocked.");
  };

  // ---------- Co-Host: invite, chat, removal ----------
  // Post-booking invite from inside the Event Folder
  const sendFolderCoHostInvite = () => {
    const name = folderInviteName.trim() || "Your Co-Host";
    const perm = folderInvitePerm;
    const capturedIdx = folderIdx;
    setBookedEvents((evts) => evts.map((e, i) =>
      i === capturedIdx
        ? { ...e, coHost: { name, permission: perm, invitedAt: new Date().toISOString(), avatar: null }, coHostActive: false, coHostMessages: e.coHostMessages || [] }
        : e
    ));
    ok(`✓ Co-Host invite sent to ${name}!`);
    setNotifs((n) => [{ msg: `🤝 Co-Host invite sent to ${name}`, time: new Date().toISOString() }, ...n]);
    setNotifCount((c) => c + 1);
    setFolderInviteStep(0); setFolderInvitePerm(null); setFolderInviteName(""); setFolderInvitePhone("");
    scheduleCoHostAcceptance(capturedIdx, name, perm);
  };

  const sendCoHostInvite = () => {
    const name = coHostInput.trim() || "Your Co-Host";
    setEvent((ev) => ({ ...ev, coHost: { name, permission: coHostPermission, invitedAt: new Date().toISOString(), avatar: null } }));
    ok(`✓ Co-Host invite sent to ${name}!`);
    setNotifs((n) => [{ msg: `🤝 Co-Host invite sent to ${name}`, time: new Date().toISOString() }, ...n]);
    setNotifCount((c) => c + 1);
    setScreen("qType"); // zero friction — straight into planning
  };

  const sendCoHostMessage = () => {
    const ev = bookedEvents[folderIdx];
    const text = folderCoHostMsg.trim();
    if (!ev?.coHost || !text) return;
    const newMsg = { from: "host", text, time: new Date().toISOString() };
    updateEvent((e) => ({ ...e, coHostMessages: [...(e.coHostMessages || []), newMsg] }));
    setFolderCoHostMsg("");
    if (ev.coHost.permission === "full") {
      // Full Access co-hosts are "active planners" — mock a reply in 2–4s
      // (index + name captured now so the reply can't land on the wrong event)
      const coName = ev.coHost.name;
      const capturedIdx = folderIdx;
      const reply = COHOST_REPLIES[Math.floor(Math.random() * COHOST_REPLIES.length)];
      setTimeout(() => {
        const t = new Date().toISOString();
        setBookedEvents((evts) => evts.map((e, i) => (i === capturedIdx
          ? { ...e, coHostMessages: [...(e.coHostMessages || []), { from: "cohost", text: reply, time: t }] }
          : e)));
        setNotifs((n) => [{ msg: `🤝 ${coName}: ${reply}`, time: t }, ...n]);
        setNotifCount((c) => c + 1);
      }, 2000 + Math.random() * 2000);
    }
  };

  const removeCoHost = () => {
    updateEvent((e) => ({ ...e, coHost: null, coHostMessages: [], coHostActive: false }));
    setConfirmRemoveCoHost(false);
    ok("Co-Host removed from this event");
  };

  // Permission pill shared by hub card, folder header, and the Co-Host tab
  const CoHostBadge = ({ permission }) => (
    permission === "full"
      ? <span className="text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap" style={{ background: C, color: CT }}>✏️ Full Access</span>
      : <span className="text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap bg-gray-100 text-gray-500">👀 View Only</span>
  );

  const requestRefund = (c) => {
    if (ezBalance < (c.paidAmount || 0)) { err(`Insufficient EZ Cash to refund ${c.name}`); return; }
    setConfirmRefund(c);
  };

  const doRefund = () => {
    const c = confirmRefund;
    if (!c) return;
    setEzBalance((b) => b - c.paidAmount);
    setEzLedger((l) => {
      const i = l.findIndex((e) => e.timestamp === c.paidAt && e.name === c.name);
      if (i < 0) return l;
      const next = [...l];
      next.splice(i, 1);
      return next;
    });
    updateEvent((e) => ({
      ...e,
      contributors: e.contributors.map((x) =>
        x.requestedAt === c.requestedAt && x.guestIdx === c.guestIdx
          ? { ...x, status: "pending", paidAmount: null, paidAt: null }
          : x
      ),
    }));
    ok(`↩ Refund of $${c.paidAmount} sent to ${c.name}`);
    setConfirmRefund(null);
  };

  const payBalanceNow = () => {
    setBookedEvents((evts) => evts.map((e, i) => (i === addOnFolderIdx ? { ...e, paidInFull: true } : e)));
    if (ezApplied > 0) setEzBalance((b) => Math.max(0, b - ezApplied)); // EZ Cash debits only on confirm
    ok("✓ Balance paid! Vendor additions unlocked.");
    setEzApplied(0);
    setScreen("hub");
  };

  const addOnEv = bookedEvents[addOnFolderIdx];

  // Event address resolution: a booked venue auto-supplies the address; otherwise the host types one
  const bookedVenueItem = (cart["Venue"] || []).find(Boolean);
  const venueAddr = bookedVenueItem?.vendor
    ? VENDORS["Venue"].find((v) => v.id === bookedVenueItem.vendor.id)?.addr || null
    : null;
  const addressRequired = !venueAddr && !eventAddress.trim();
  const isPlanning = PLANNING_SCREENS.includes(screen);

  // ---------- shared UI ----------
  // BrightShell must keep a STABLE component identity across renders. Defined inline
  // without memoization, React remounts its whole subtree on each keystroke and
  // controlled inputs lose focus. useMemo pinned to the session theme (which never
  // changes mid-session) keeps the identity stable. The same reasoning is why every
  // other helper below is invoked as a plain function — {Fn(props)} — not as <Fn />.
  const BrightShell = useMemo(() => {
    const Shell = ({ children, back, step, topRight, extras }) => (
      <div className="min-h-screen flex flex-col" style={{ background: theme.main, color: theme.text }}>
        <div className="flex items-center justify-between px-5 pt-12 pb-2">
          {back ? (
            <button onClick={back} className="p-1 rounded-full" style={{ color: theme.text }}><ChevronLeft size={26} /></button>
          ) : <span />}
          <div className="flex items-center gap-3">
            {step && <span className="text-sm font-semibold opacity-80 text-right">{step}</span>}
            {topRight}
            {extras}
          </div>
        </div>
        {children}
      </div>
    );
    return Shell;
  }, [theme]);

  const NextBtn = ({ label = "Next →", onClick, disabled }) => (
    <button onClick={onClick} disabled={disabled}
      className="w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition active:scale-95 disabled:opacity-40"
      style={{ background: "#FFFFFF", color: C }}>
      {label}
    </button>
  );

  const ProgressBar = ({ note }) => (
    <div className="px-5 py-3 bg-white border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${progress}%`, background: C }} />
        </div>
        <span className="text-sm font-extrabold w-12 text-right" style={{ color: C }}>{progress}%</span>
      </div>
      {note && <div className="text-[11px] text-center mt-1.5 font-semibold" style={{ color: C }}>{note}</div>}
    </div>
  );

  const Hero = ({ v, h = "h-44" }) => (
    <div className={`${h} w-full flex items-center justify-center text-6xl`}
      style={{ background: `linear-gradient(135deg, ${v.g[0]}, ${v.g[1]})` }}>
      <span className="drop-shadow-lg">{v.e}</span>
    </div>
  );

  const SponsoredBadge = () => (
    <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full text-white shadow-md flex items-center gap-1"
      style={{ background: "linear-gradient(135deg, #D4A017, #F2C94C)" }}>
      ★ Sponsored
    </span>
  );

  // Planning-screen quick access: notifications bell + planning menu home.
  // Built per-render (live notifCount) and passed into BrightShell as a prop, so the
  // useMemo'd Shell stays identity-stable and inputs keep focus.
  const PlanningBell = ({ variant = "bright" }) => (
    <button onClick={() => { setShowNotifs(true); setNotifCount(0); }}
      className={`relative flex items-center justify-center active:scale-90 transition shrink-0 ${variant === "photo" ? "w-10 h-10 rounded-full bg-black/50 text-white" : "w-8 h-8"}`}
      style={variant === "bright" ? { color: theme.text } : variant === "dark" ? { color: "#9ca3af" } : {}}>
      <Bell size={19} />
      {notifCount > 0 && <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-red-500" />}
    </button>
  );

  const PlanningHome = ({ variant = "bright" }) => (
    <button onClick={() => setShowPlanningMenu(true)}
      className="flex items-center gap-1.5 px-3 py-2 rounded-full font-bold text-xs active:scale-90 transition shadow-sm shrink-0"
      style={variant === "bright"
        ? { background: "rgba(255,255,255,0.25)", color: theme.text, backdropFilter: "blur(4px)" }
        : variant === "photo"
          ? { background: "rgba(0,0,0,0.5)", color: "#fff", backdropFilter: "blur(4px)" }
          : { background: "#F3F4F6", color: "#6B7280" }}>
      <Home size={16} />
      <span>Menu</span>
    </button>
  );

  const planningExtras = isPlanning ? <>{PlanningBell({})}{PlanningHome({})}</> : null;

  // Selection radio shared by the card picker, payment options, and plan cards
  const RadioDot = ({ on }) => (
    <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0"
      style={{ borderColor: on ? C : "#d1d5db", background: on ? C : "white" }}>
      {on && <Check size={14} color={CT} />}
    </div>
  );

  const NicePickBar = () => {
    if (!catItems(currentCat).length) return null;
    const next = nextUnfilledCat();
    return (
      <div className="fixed bottom-0 left-0 right-0 px-5 pb-8 pt-3 z-40"
        style={{ background: "linear-gradient(to top, rgba(249,250,251,1) 65%, rgba(249,250,251,0))", animation: "ezSlideUp 0.3s ease-out" }}>
        <button onClick={nicePickNext}
          className="w-full py-4 rounded-2xl font-bold text-base shadow-xl active:scale-95 transition"
          style={{ background: C, color: CT }}>
          ✓ Nice pick! {next ? `Next: ${next} →` : "Head to Summary →"}
        </button>
      </div>
    );
  };

  // persistent add-on cart bar — appears once the cart has any items, updates live
  const AddOnBar = () => {
    if (!addOnMode || addOnCart.length === 0) return null;
    const count = addOnCart.length;
    return (
      <div className="fixed bottom-0 left-0 right-0 px-5 pb-8 pt-3 z-40"
        style={{ background: "linear-gradient(to top, rgba(249,250,251,1) 65%, rgba(249,250,251,0))", animation: "ezSlideUp 0.3s ease-out" }}>
        <button onClick={() => setScreen("addOnCheckout")}
          className="w-full py-4 rounded-2xl font-bold text-base shadow-xl active:scale-95 transition"
          style={{ background: C, color: CT }}>
          🛒 {count} item{count > 1 ? "s" : ""} · {money(addOnCartTotal)} · Review Add-Ons →
        </button>
      </div>
    );
  };

  // "Add to the Party" entry states — one source of truth for hub cards and the folder main tab
  const AddToPartySection = ({ idx, ev, days, wrapCls, btnCls, stop }) => {
    const guard = stop ? { onClick: (e) => e.stopPropagation() } : {};
    const openPath = (
      <div className={wrapCls} {...guard}>
        {days > 14 && days <= 21 && (
          <div className="text-xs font-bold text-amber-600 text-center mb-2">⚡ {days - 14} days left to add vendors</div>
        )}
        <button onClick={() => enterAddOn(idx)}
          className={`w-full ${btnCls} rounded-2xl font-bold text-sm active:scale-95 transition shadow-md`}
          style={{ background: C, color: CT }}>
          🎉 Add to the Party →
        </button>
      </div>
    );
    // Paid-in-full hosts can always add vendors — checked FIRST so the 14-day gate never blocks them
    if (ev.paidInFull) return openPath;
    // PROTOTYPE ONLY — 14-day balance gate is a known spec gap. Production requires a real payment schedule tied to the lending partner flow.
    if (days <= 14) return (
      <div className={`${wrapCls} text-xs text-gray-400 text-center`}>⏰ Vendor additions closed · 14-day cutoff passed</div>
    );
    if (!ev.plan) return (
      <div className={wrapCls} {...guard}>
        <div className="text-xs text-gray-500 text-center mb-2">💳 Pay your remaining balance first to unlock vendor additions</div>
        <button onClick={() => { setAddOnFolderIdx(idx); setScreen("payBalance"); }}
          className={`w-full ${btnCls} rounded-2xl font-bold text-sm border-2 bg-white active:scale-95 transition`}
          style={{ borderColor: C, color: C }}>
          Pay Balance Now →
        </button>
      </div>
    );
    return openPath; // payment-plan events: lender already paid vendors — additions stay open
  };

  // Event location card — read-only when a venue supplies the address, required input otherwise
  const AddressCard = () => (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="text-sm font-black text-gray-900 mb-2">📍 Event Location</div>
      {venueAddr ? (
        <div className="rounded-xl p-3" style={{ background: CS }}>
          <div className="font-bold text-sm" style={{ color: C }}>{bookedVenueItem.vendor.e} {bookedVenueItem.vendor.name}</div>
          <div className="text-xs text-gray-500 mt-0.5">{venueAddr}</div>
          <div className="text-[10px] font-bold mt-1" style={{ color: "#15803D" }}>Auto-filled from your venue ✓</div>
        </div>
      ) : (
        <>
          <input value={eventAddress} onChange={(e) => setEventAddress(e.target.value)}
            placeholder="Enter your event address"
            className={`w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-800 placeholder-gray-400 outline-none text-sm font-medium border-2 ${addrTouched && addressRequired ? "border-red-400" : "border-transparent"}`} />
          {addrTouched && addressRequired ? (
            <div className="text-[11px] font-bold text-red-500 mt-1.5">Please enter your event address</div>
          ) : (
            <div className="text-[11px] text-gray-400 mt-1.5">Required — your vendors need this to plan for your event</div>
          )}
        </>
      )}
    </div>
  );

  // Saved/new card selector — shared by both payment screens
  const CardSelector = () => (
    <div className="space-y-2.5">
      <button onClick={() => setCardChoice("saved")}
        className="w-full rounded-2xl border-2 p-4 flex items-center gap-3 transition active:scale-[0.98] text-left"
        style={{ borderColor: cardChoice === "saved" ? C : "#f3f4f6", background: cardChoice === "saved" ? CS : "white" }}>
        <div className="w-11 h-8 rounded-md flex items-center justify-center text-white text-[10px] font-black tracking-wider shrink-0"
          style={{ background: "linear-gradient(135deg, #1A1F71, #3B4CC0)" }}>VISA</div>
        <div className="flex-1">
          <div className="font-bold text-gray-900 text-sm">Visa •••• 4242</div>
          <div className="text-xs text-gray-400">Expires 08/28 · Default</div>
        </div>
        {RadioDot({ on: cardChoice === "saved" })}
      </button>
      <button onClick={() => setCardChoice("new")}
        className="w-full rounded-2xl border-2 p-4 flex items-center gap-3 transition active:scale-[0.98] text-left"
        style={{ borderColor: cardChoice === "new" ? C : "#f3f4f6", background: cardChoice === "new" ? CS : "white" }}>
        <div className="w-11 h-8 rounded-md bg-gray-100 flex items-center justify-center shrink-0">
          <CreditCard size={16} className="text-gray-500" />
        </div>
        <div className="flex-1 font-bold text-gray-900 text-sm">+ Add New Card</div>
        {RadioDot({ on: cardChoice === "new" })}
      </button>
      {cardChoice === "new" && (
        <div className="rounded-2xl bg-gray-50 p-4 space-y-2.5" style={{ animation: "ezSlideUp 0.25s ease-out" }}>
          <input placeholder="Card number" className="w-full px-4 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 outline-none text-sm border border-gray-100" />
          <input placeholder="Name on card" className="w-full px-4 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 outline-none text-sm border border-gray-100" />
          <div className="flex gap-2.5">
            <input placeholder="MM / YY" className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 outline-none text-sm border border-gray-100" />
            <input placeholder="CVV" className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 outline-none text-sm border border-gray-100" />
          </div>
        </div>
      )}
    </div>
  );

  // Invite modal — mock invite preview + share sheet (invite card now shows party time)
  // One share sheet, three surfaces — per-site look preserved via props
  const ShareGrid = ({ variant = "light", copyMsg = "Link copied! 🔗", iconSize = 18, circleCls = "w-10 h-10", labelCls = "text-[10px]" }) => (
    <div className="grid grid-cols-4 gap-2.5">
      {[
        { icon: Link2, label: "Copy Link", msg: copyMsg },
        { icon: MessageCircle, label: "iMessage", msg: "Opening iMessage… (demo)" },
        { icon: Send, label: "WhatsApp", msg: "Opening WhatsApp… (demo)" },
        { icon: Share2, label: "Instagram", msg: "Opening Instagram… (demo)" },
      ].map(({ icon: Icon, label, msg }) =>
        variant === "bright" ? (
          <button key={label} onClick={() => ok(msg)}
            className="bg-white rounded-2xl py-3.5 flex flex-col items-center gap-1.5 active:scale-90 transition shadow-sm">
            <span style={{ color: C }}><Icon size={iconSize} /></span>
            <span className={`${labelCls} font-bold text-gray-500`}>{label}</span>
          </button>
        ) : (
          <button key={label} onClick={() => ok(msg)}
            className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-gray-50 active:scale-95 transition">
            <div className={`${circleCls} rounded-full flex items-center justify-center`} style={{ background: CS }}>
              <Icon size={iconSize} style={{ color: CD }} />
            </div>
            <span className={`${labelCls} font-bold text-gray-600`}>{label}</span>
          </button>
        )
      )}
    </div>
  );

  const InviteModal = ({ ev }) => (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setShowInvite(false)}>
      <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}
        style={{ animation: "ezSlideUp 0.3s ease-out" }}>
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
        <div className="text-xl font-black text-gray-900">Invite Your Guests</div>
        <div className="text-xs text-gray-400 mt-0.5 mb-4">Guests can RSVP, see updates & view your event — all on EZ</div>

        {/* Invite preview card — what the guest receives */}
        <div className="rounded-3xl p-6 text-center shadow-lg" style={{ background: `linear-gradient(145deg, ${C}, ${CD})`, color: CT }}>
          <div className="text-[10px] font-black tracking-[0.2em] uppercase opacity-80">You're Invited</div>
          <div className="text-4xl mt-2">{ev?.emoji}</div>
          <div className="text-2xl font-black mt-2 leading-tight">{ev?.name}</div>
          <div className="text-sm font-semibold opacity-90 mt-1.5">📅 {ev?.date}, {yearFor(ev?.date)} · 📍 {ev?.area}</div>
          {ev?.startTime && <div className="text-sm font-semibold opacity-90 mt-0.5">🕒 {timeRange(ev)}</div>}
          <div className="mt-4 inline-block bg-white/20 rounded-full px-4 py-1.5 text-xs font-bold">Tap to RSVP →</div>
          <div className="mt-4 pt-3 border-t border-white/20 text-[10px] font-bold tracking-wide opacity-80">
            EZ · Plan it with EZ
          </div>
        </div>

        {/* Preview the guest-side RSVP flow */}
        <button
          onClick={() => {
            setShowInvite(false);
            setGuestPreviewScreen(1);
            setShowGuestPreview(true);
          }}
          className="w-full rounded-2xl border-2 p-3.5 flex items-center justify-between active:scale-[0.98] transition mt-5"
          style={{ borderColor: C, background: CS }}>
          <div className="text-left">
            <div className="font-black text-sm" style={{ color: C }}>👁 Preview what guests see →</div>
            <div className="text-xs text-gray-400 mt-0.5">See the full RSVP experience before sending</div>
          </div>
          <ChevronRight size={16} style={{ color: C }} />
        </button>

        {/* Share options */}
        <div className="mt-4">{ShareGrid({})}</div>

        <div className="text-[10px] text-gray-400 text-center mt-4 px-4">
          Every invite introduces your guests to EZ — they can view vendors, get updates, and RSVP in one tap.
        </div>
        <button onClick={() => setShowInvite(false)}
          className="w-full rounded-2xl py-3.5 font-bold mt-4 active:scale-95 transition" style={{ background: C, color: CT }}>
          Done
        </button>
      </div>
    </div>
  );

  // ================= SCREEN RENDER =================
  // ================== VENDOR SIDE (EZ for Business) ==================
  const upSignup = (patch) => setVendorSignupData((d) => ({ ...d, ...patch }));

  const signInPersona = (persona) => {
    const stats = genVendorStats(persona);
    setVendorProfile({ ...persona, stats, bookings: stats.bookings });
    setVendorNotifs([
      { msg: `🎉 New booking from ${stats.bookings[0]?.hostName} — ${stats.bookings[0]?.date}`, time: new Date(Date.now() - 3600000).toISOString() },
      { msg: `💰 Deposit of ${money(stats.bookings[0]?.depositAmount)} received`, time: new Date(Date.now() - 7200000).toISOString() },
      { msg: `📅 Balance of ${money(stats.bookings[1]?.balanceAmount || 400)} releases ${stats.bookings[1]?.balanceReleaseDate || "Aug 6"}`, time: new Date(Date.now() - 86400000).toISOString() },
    ]);
    setVendorNotifCount(3);
    setVendorDashTab("home");
    setVendorScreen("vendorDash");
  };

  const submitVendorSignup = () => {
    const d = vendorSignupData;
    const pkgs = d.packages.filter((x) => x.n.trim() && +x.p > 0).map((x) => ({ n: x.n.trim(), p: +x.p }));
    const persona = {
      id: "newv", name: d.businessName.trim() || "My Business", category: d.category || "Food & Drink",
      group: CATEGORY_GROUP[d.category] || "food",
      emoji: "🏪", g: [VG, "#0a5c3c"],
      rating: 5.0, reviews: 0,
      bio: d.bio.trim() || "New EZ business — full profile coming soon.",
      lastPayout: 0,
      packages: pkgs.length ? pkgs : [{ n: "Standard Package", p: 300 }],
      deals: d.deals, availability: d.availability, openTime: d.openTime, closeTime: d.closeTime,
      isNew: true,
    };
    const stats = genVendorStats(persona);
    setVendorProfile({ ...persona, stats, bookings: stats.bookings });
    setVendorNotifs([
      { msg: `🎉 Welcome to EZ for Business, ${persona.name}!`, time: new Date().toISOString() },
      { msg: `⏳ Your profile is under review — goes live within 48 hours`, time: new Date().toISOString() },
      { msg: `📊 ${15 + Math.floor(Math.random() * 45)} hosts searched for ${persona.category} in Houston this week`, time: new Date(Date.now() - 3600000).toISOString() },
    ]);
    setVendorNotifCount(3);
    setVendorDashTab("home");
    setVendorScreen("vendorDash");
    ok("🎉 Profile submitted! Welcome to EZ for Business");
  };

  const vendorSignOut = () => {
    setVendorMode(false);
    setVendorProfile(null);
    setVendorScreen("vendorSignIn");
    setVendorNotifs([]); setVendorNotifCount(0); setShowVendorNotifs(false);
    setVendorSignupStep(1);
    setScreen("auth");
  };

  // Shared dark-shell input styling
  const vIn = "w-full px-4 py-3.5 rounded-xl outline-none text-sm font-medium text-white placeholder-gray-500";
  const vInBg = { background: VCARD };

  const VendorSignInScreen = () => (
    <div className="min-h-screen flex flex-col" style={{ background: VNAVY }}>
      <div className="px-6 pt-12">
        <button
          onClick={() => { setVendorMode(false); setScreen("auth"); }}
          className="w-10 h-10 rounded-full flex items-center justify-center active:scale-90 transition mb-4"
          style={{ background: "rgba(255,255,255,0.08)", color: "#9CA3AF" }}>
          <ChevronLeft size={22} />
        </button>
        <div>
          <span className="text-4xl font-black" style={{ color: VG }}>EZ</span>
          <span className="ml-2 text-sm font-bold text-gray-400">For Business</span>
        </div>
        <div className="text-2xl font-black text-white mt-8">Welcome back</div>
        <div className="text-sm text-gray-400 mt-1 mb-6">Pick your profile to continue</div>
        <div className="grid grid-cols-2 gap-3">
          {VENDOR_PERSONAS.map((v) => (
            <button key={v.id} onClick={() => signInPersona(v)}
              className="rounded-2xl overflow-hidden text-left active:scale-95 transition border"
              style={{ background: VCARD, borderColor: "#283548" }}>
              <div className="h-20 flex items-center justify-center text-4xl"
                style={{ background: `linear-gradient(135deg, ${v.g[0]}, ${v.g[1]})` }}>{v.emoji}</div>
              <div className="p-3">
                <div className="font-black text-white text-sm leading-tight">{v.name}</div>
                <div className="text-[11px] text-gray-400 mt-0.5">{v.category}</div>
                <div className="text-[11px] text-gray-400 mt-1">⭐ {v.rating} · {v.reviews} reviews</div>
                <div className="text-[11px] font-bold mt-1.5" style={{ color: VG }}>Last payout: {money(v.lastPayout)}</div>
              </div>
            </button>
          ))}
        </div>
        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs font-semibold text-gray-500">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>
        {/* Real account sign-in */}
        <div className="rounded-2xl p-5 space-y-3" style={{ background: VCARD }}>
          <div className="text-sm font-black text-white">Sign in to your account</div>
          <input placeholder="Email address" type="email"
            className="w-full px-4 py-3.5 rounded-xl text-white placeholder-gray-500 outline-none text-sm"
            style={{ background: VNAVY }} />
          <input placeholder="Password" type="password"
            className="w-full px-4 py-3.5 rounded-xl text-white placeholder-gray-500 outline-none text-sm"
            style={{ background: VNAVY }} />
          <button
            onClick={() => {
              // Mock sign-in — prototype loads a generic vendor session
              const fallbackPersona = VENDOR_PERSONAS[0];
              const stats = genVendorStats(fallbackPersona);
              setVendorProfile({ ...fallbackPersona, stats, bookings: stats.bookings });
              setVendorNotifs([
                { msg: `🎉 New booking from ${stats.bookings[0]?.hostName} — ${stats.bookings[0]?.date}`, time: new Date(Date.now() - 3600000).toISOString() },
                { msg: `💰 Deposit of ${money(stats.bookings[0]?.depositAmount)} received`, time: new Date(Date.now() - 7200000).toISOString() },
              ]);
              setVendorNotifCount(2);
              setVendorDashTab("home");
              setVendorScreen("vendorDash");
              ok("Welcome back! 👋");
            }}
            className="w-full py-3.5 rounded-xl font-bold text-sm active:scale-95 transition"
            style={{ background: VG, color: VNAVY }}>
            Sign In →
          </button>
          <button onClick={() => ok("Password reset email sent — check your inbox ✓")}
            className="w-full text-center text-xs font-semibold text-gray-500 active:scale-95 transition">
            Forgot password?
          </button>
        </div>
        <button onClick={() => { setVendorSignupStep(1); setVendorScreen("vendorSignup"); }}
          className="w-full mt-6 py-4 rounded-2xl font-bold text-sm border-2 active:scale-95 transition"
          style={{ borderColor: VG, color: VG }}>
          New vendor? List your business →
        </button>
        <button
          onClick={() => { setVendorMode(false); setScreen("auth"); }}
          className="block mx-auto text-xs font-semibold text-gray-500 active:scale-95 transition mt-4 pb-10">
          ← Back to host sign in
        </button>
      </div>
    </div>
  );

  const VendorSignupScreen = () => {
    const d = vendorSignupData;
    const step = vendorSignupStep;
    const group = CATEGORY_GROUP[d.category] || "food";
    const canNext =
      step === 2 ? d.businessName.trim() && d.ownerName.trim() && d.phone.trim() && d.email.trim()
      : step === 3 ? !!d.category
      : step === 5 ? d.packages.some((x) => x.n.trim() && +x.p > 0)
      : true;
    const next = () => setVendorSignupStep(step + 1);
    const allCats = [...LIVE_CATEGORIES, ...VENDOR_TYPES_COMING, ...VENDOR_TYPES_MORE];
    return (
      <div className="min-h-screen flex flex-col" style={{ background: VNAVY }}>
        <div className="flex items-center justify-between px-5 pt-12 pb-2">
          <button onClick={() => (step === 1 ? setVendorScreen("vendorSignIn") : setVendorSignupStep(step - 1))}
            className="p-1 text-gray-400"><ChevronLeft size={26} /></button>
          <span className="text-sm font-semibold text-gray-400">Step {step} of 9</span>
        </div>
        <div className="flex-1 px-6 pt-2 overflow-y-auto pb-6">
          <div className="text-2xl font-black mb-1" style={{ color: VG }}>EZ <span className="text-xs font-bold text-gray-400">for Business</span></div>

          {step === 1 && (
            <div className="mt-6">
              <div className="text-5xl">🏪</div>
              <div className="text-2xl font-black text-white mt-4">Grow your business with EZ</div>
              <div className="text-sm text-gray-400 mt-2 leading-relaxed">Reach thousands of Houston event planners — no monthly fees, no upfront costs. You only pay when you book.</div>
              <div className="mt-7 space-y-4">
                {[["💰", "Get paid before every event — guaranteed"], ["📅", "You control your calendar and availability"], ["🎯", "Customers come to you — no chasing leads"]].map(([i, t]) => (
                  <div key={t} className="flex items-center gap-3">
                    <span className="text-2xl">{i}</span>
                    <span className="text-sm font-semibold text-white">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-5">Tell us about your business</div>
              {/* Uncontrolled (defaultValue) — text + focus survive re-renders; state captures keystrokes for review */}
              <div className="space-y-3">
                <input defaultValue={d.businessName} onChange={(e) => upSignup({ businessName: e.target.value })} placeholder="Business name" className={vIn} style={vInBg} />
                <input defaultValue={d.ownerName} onChange={(e) => upSignup({ ownerName: e.target.value })} placeholder="Owner name" className={vIn} style={vInBg} />
                <input defaultValue={d.phone} onChange={(e) => upSignup({ phone: e.target.value })} placeholder="Phone" inputMode="tel" className={vIn} style={vInBg} />
                <div>
                  <div className="text-xs font-bold mb-1.5" style={{ color: VG }}>EIN (Employer Identification Number)</div>
                  <input defaultValue={d.ein} onChange={(e) => upSignup({ ein: e.target.value })} placeholder="XX-XXXXXXX" className={vIn} style={vInBg} />
                  <div className="text-[10px] text-gray-500 mt-1">Your 9-digit federal tax ID. Found on your SS-4 or any IRS correspondence.</div>
                </div>
                <div>
                  <div className="text-xs font-bold mb-1.5" style={{ color: VG }}>Business License Number</div>
                  <input defaultValue={d.license} onChange={(e) => upSignup({ license: e.target.value })} placeholder="TX-XXXXXXXX" className={vIn} style={vInBg} />
                  <div className="text-[10px] text-gray-500 mt-1">Texas business license, DBA, or assumed name certificate number.</div>
                </div>
                <input defaultValue={d.email} onChange={(e) => upSignup({ email: e.target.value })} placeholder="Email" className={vIn} style={vInBg} />
              </div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-5 mb-2">Years in business</div>
              <div className="flex items-center gap-4">
                <button onClick={() => upSignup({ yearsInBusiness: Math.max(0, (+d.yearsInBusiness || 0) - 1) })}
                  className="w-11 h-11 rounded-full font-black text-white active:scale-90 transition" style={vInBg}>−</button>
                <div className="text-3xl font-black text-white min-w-[64px] text-center">{(+d.yearsInBusiness || 0) >= 20 ? "20+" : (+d.yearsInBusiness || 0)}</div>
                <button onClick={() => upSignup({ yearsInBusiness: Math.min(20, (+d.yearsInBusiness || 0) + 1) })}
                  className="w-11 h-11 rounded-full font-black text-white active:scale-90 transition" style={vInBg}>+</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-1">What do you offer?</div>
              <div className="text-xs text-gray-400 mb-4">Coming-soon categories can join the waitlist now</div>
              <div className="grid grid-cols-2 gap-2.5">
                {allCats.map((cat) => {
                  const live = LIVE_CATEGORIES.includes(cat);
                  const on = d.category === cat;
                  return (
                    <button key={cat}
                      onClick={() => {
                        upSignup({ category: cat });
                        if (!live) ok(`You'll be first notified when ${cat} launches on EZ ✓`);
                      }}
                      className="px-3 py-3 rounded-xl text-left border-2 active:scale-95 transition"
                      style={{ background: VCARD, borderColor: on ? VG : "#283548" }}>
                      <div className="text-sm font-bold text-white leading-tight">{cat}</div>
                      <span className="inline-block mt-1.5 text-[9px] font-black uppercase px-1.5 py-0.5 rounded"
                        style={live ? { background: "rgba(0,184,112,0.18)", color: VG } : { background: "#283548", color: "#94a3b8" }}>
                        {live ? "Live now" : "Coming soon"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-5">Tell us about your {d.category || "service"} service</div>
              <div className="space-y-4">
                {(GROUP_INTAKE[group] || GROUP_INTAKE.food).map((f) => (
                  <div key={f.key}>
                    <div className="text-xs font-bold text-gray-400 mb-1.5">{f.label}</div>
                    <input value={d.intake[f.key] || ""} onChange={(e) => upSignup({ intake: { ...d.intake, [f.key]: e.target.value } })}
                      placeholder={f.placeholder} className={vIn} style={vInBg} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-1">Packages & pricing</div>
              <div className="text-xs text-gray-400 mb-4">At least one package required · up to 3</div>
              <div className="space-y-3">
                {d.packages.map((pkg, i) => (
                  <div key={i} className="flex gap-2.5 items-center">
                    {/* Package name — takes most of the width */}
                    <input
                      value={pkg.n}
                      onChange={(e) => {
                        const updated = [...d.packages];
                        updated[i] = { ...updated[i], n: e.target.value };
                        setVendorSignupData((x) => ({ ...x, packages: updated }));
                      }}
                      placeholder="Package name"
                      className="flex-[2] min-w-0 px-4 py-3.5 rounded-2xl text-white placeholder-gray-500 outline-none text-sm font-medium"
                      style={{ background: VCARD }}
                    />
                    {/* Price — fixed narrow width, $ prefix visible */}
                    <div className="flex items-center rounded-2xl px-3 py-3.5 gap-1 shrink-0" style={{ background: VCARD, width: "110px" }}>
                      <span className="text-gray-400 font-bold text-sm">$</span>
                      <input
                        value={pkg.p}
                        onChange={(e) => {
                          const updated = [...d.packages];
                          updated[i] = { ...updated[i], p: e.target.value.replace(/[^0-9]/g, "") };
                          setVendorSignupData((x) => ({ ...x, packages: updated }));
                        }}
                        placeholder="Price"
                        inputMode="numeric"
                        className="flex-1 min-w-0 bg-transparent text-white placeholder-gray-500 outline-none text-sm font-bold text-right"
                      />
                    </div>
                    {/* Remove — only when more than 1 row */}
                    {d.packages.length > 1 && (
                      <button
                        onClick={() => setVendorSignupData((x) => ({ ...x, packages: x.packages.filter((_, idx) => idx !== i) }))}
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition"
                        style={{ background: VCARD, color: "#6B7280" }}>
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {d.packages.length < 3 && (
                <button onClick={() => setVendorSignupData((x) => ({ ...x, packages: [...x.packages, { n: "", p: "" }] }))}
                  className="text-sm font-bold active:scale-95 transition mt-3" style={{ color: VG }}>
                  + Add Package
                </button>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-1">Got a deal or promo? (optional)</div>
              <div className="text-xs text-gray-400 mb-4">Deals appear on your vendor card and attract more bookings</div>
              <textarea value={d.deals} onChange={(e) => upSignup({ deals: e.target.value })} rows={4}
                placeholder="e.g. Free chips & salsa on orders over $500"
                className={`${vIn} resize-none`} style={vInBg} />
              <button onClick={next} className="mt-2 text-sm font-bold text-gray-400 underline">Skip for now</button>
            </div>
          )}

          {step === 7 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-4">Photos & bio</div>
              <div className="grid grid-cols-3 gap-2.5">
                {[0, 1, 2].map((i) => (
                  <button key={i} onClick={() => ok("Photo uploads coming soon — your profile will go live and we'll notify you when photos are available ✓")}
                    className="aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 active:scale-95 transition"
                    style={{ borderColor: "#334155" }}>
                    <span className="text-2xl">📷</span>
                    <span className="text-[9px] font-bold text-gray-500">Tap to upload</span>
                  </button>
                ))}
              </div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-5 mb-2">Add bio</div>
              <textarea value={d.bio} onChange={(e) => upSignup({ bio: e.target.value })} rows={4}
                placeholder="Tell hosts what makes your business special…"
                className={`${vIn} resize-none`} style={vInBg} />
            </div>
          )}

          {step === 8 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-4">Your availability</div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Days available</div>
              <div className="flex gap-1.5 flex-wrap">
                {["SU", "MO", "TU", "WE", "TH", "FR", "SA"].map((day) => {
                  const on = d.availability.days.includes(day);
                  return (
                    <button key={day}
                      onClick={() => upSignup({ availability: { ...d.availability, days: on ? d.availability.days.filter((x) => x !== day) : [...d.availability.days, day] } })}
                      className="w-11 h-11 rounded-full font-black text-xs active:scale-90 transition"
                      style={on ? { background: VG, color: "#06281b" } : { background: VCARD, color: "#94a3b8" }}>
                      {day}
                    </button>
                  );
                })}
              </div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-6 mb-2">Max bookings per day</div>
              <div className="flex items-center gap-4">
                <button onClick={() => upSignup({ availability: { ...d.availability, maxPerDay: Math.max(1, d.availability.maxPerDay - 1) } })}
                  className="w-11 h-11 rounded-full font-black text-white active:scale-90 transition" style={vInBg}>−</button>
                <div className="text-3xl font-black text-white min-w-[44px] text-center">{d.availability.maxPerDay}</div>
                <button onClick={() => upSignup({ availability: { ...d.availability, maxPerDay: Math.min(5, d.availability.maxPerDay + 1) } })}
                  className="w-11 h-11 rounded-full font-black text-white active:scale-90 transition" style={vInBg}>+</button>
              </div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-6 mb-2">Hours</div>
              <div className="flex gap-2.5">
                {[["openTime", "Open time"], ["closeTime", "Close time"]].map(([k, lbl]) => (
                  <select key={k} value={d[k]} onChange={(e) => upSignup({ [k]: e.target.value })}
                    className="flex-1 px-3 py-3.5 rounded-xl outline-none text-sm font-medium text-white" style={vInBg}>
                    <option value="">{lbl}</option>
                    {TIMES.map((t) => <option key={t.label} value={t.label}>{t.label}</option>)}
                  </select>
                ))}
              </div>
            </div>
          )}

          {step === 9 && (
            <div className="mt-4">
              <div className="text-xl font-black text-white mb-4">Review & submit</div>
              <div className="rounded-2xl p-4 space-y-2.5" style={vInBg}>
                {[
                  ["Business", d.businessName || "—"],
                  ["Owner", d.ownerName || "—"],
                  ["EIN", d.ein.trim() ? `•••-•${d.ein.replace(/[^0-9]/g, "").slice(-4) || "••••"}` : "Not provided"],
                  ["Business License", d.license.trim() || "Not provided"],
                  ["Category", d.category || "—"],
                  ["Years in business", (+d.yearsInBusiness || 0) >= 20 ? "20+" : `${+d.yearsInBusiness || 0}`],
                  ["Packages", d.packages.filter((x) => x.n.trim()).map((x) => `${x.n} — $${x.p || 0}`).join(" · ") || "—"],
                  ["Deal", d.deals.trim() || "None"],
                  ["Days", d.availability.days.length ? d.availability.days.join(" ") : "—"],
                  ["Hours", d.openTime && d.closeTime ? `${d.openTime} – ${d.closeTime}` : "—"],
                  ["Max/day", `${d.availability.maxPerDay}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 text-sm">
                    <span className="text-gray-400 font-semibold shrink-0">{k}</span>
                    <span className={`font-bold text-right ${v === "Not provided" ? "text-gray-500" : "text-white"}`}>{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl p-3.5" style={{ background: VCARD, borderLeft: "3px solid #F59E0B" }}>
                <div className="text-xs font-bold text-white">🔍 Identity & License Verification</div>
                <div className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                  EZ will verify your EIN and business license before your profile goes live. This typically takes 1–2 business days. You'll receive a confirmation once approved.
                </div>
              </div>
              <div className="text-[11px] text-gray-500 mt-3 text-center">Profiles are reviewed within 48 hours · zero fees until you book</div>
            </div>
          )}
        </div>
        <div className="px-6 pb-10 pt-3" style={{ background: VNAVY }}>
          {step === 9 ? (
            <button onClick={submitVendorSignup}
              className="w-full py-4 rounded-2xl font-bold text-base shadow-lg active:scale-95 transition"
              style={{ background: VG, color: "#06281b" }}>
              Submit for Review →
            </button>
          ) : (
            <button onClick={next} disabled={!canNext}
              className="w-full py-4 rounded-2xl font-bold text-base shadow-lg active:scale-95 transition disabled:opacity-40"
              style={{ background: VG, color: "#06281b" }}>
              {step === 1 ? "Get Started →" : "Next →"}
            </button>
          )}
        </div>
      </div>
    );
  };

  const VendorDashScreen = () => {
    const v = vendorProfile;
    if (!v) { setVendorScreen("vendorSignIn"); return null; }
    const st = v.stats;
    const totalEarned = st.monthlyNet * 3;
    const up = st.monthlyNet >= st.lastMonthNet;
    const demand = 15 + ((v.name.length * 7) % 46); // stable per profile
    const now = new Date();
    const monthName = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const bookedDays = new Set(v.bookings.filter((b) => b.dateObj && b.dateObj.getMonth() === now.getMonth()).map((b) => b.dateObj.getDate()));
    const vTab = (k, label) => (
      <button key={k} onClick={() => setVendorDashTab(k)}
        className="flex-1 py-3.5 text-[11px] font-black active:scale-95 transition"
        style={{ color: vendorDashTab === k ? VG : "#64748b" }}>
        {label}
      </button>
    );
    const FeeBreak = ({ b }) => (
      <div className="mt-2 pt-2 space-y-1 border-t" style={{ borderColor: "#283548" }}>
        <div className="flex justify-between text-xs text-gray-400"><span>Gross</span><span>{money(b.gross)}</span></div>
        <div className="flex justify-between text-xs text-gray-400"><span>EZ platform fee (9%)</span><span>−{money(b.gross - b.net)}</span></div>
        <div className="flex justify-between text-sm font-black" style={{ color: VG }}><span>Your earnings</span><span>{money(b.net)}</span></div>
      </div>
    );
    return (
      <div className="min-h-screen flex flex-col" style={{ background: VNAVY }}>
        {/* top bar */}
        <div className="px-5 pt-12 pb-3 flex items-center justify-between gap-2 border-b" style={{ borderColor: "#1e2a3d" }}>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setVendorProfile(null);
                setVendorNotifs([]);
                setVendorNotifCount(0);
                setVendorDashTab("home");
                setVendorScreen("vendorSignIn");
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition shrink-0"
              style={{ background: "rgba(255,255,255,0.08)", color: "#9CA3AF" }}>
              <ChevronLeft size={20} />
            </button>
            <div>
              <span className="text-xl font-black" style={{ color: VG }}>EZ</span>
              <span className="ml-1 text-[10px] font-bold text-gray-500">for Business</span>
            </div>
          </div>
          <div className="text-sm font-bold text-white truncate">{v.name}</div>
          <div className="flex items-center gap-3 shrink-0">
            <button onClick={() => { setShowVendorNotifs(true); setVendorNotifCount(0); }} className="relative text-gray-400 active:scale-90 transition">
              <Bell size={20} />
              {vendorNotifCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-500" />}
            </button>
            <button onClick={vendorSignOut} className="text-[11px] font-bold text-gray-500 active:scale-95 transition">Sign Out</button>
          </div>
        </div>
        {/* status banner */}
        {v.isNew ? (
          <div className="px-5 py-2.5 text-xs font-bold" style={{ background: "#3a2b12", color: "#F59E0B" }}>⏳ Profile under review · Goes live within 48 hours</div>
        ) : (
          <div className="px-5 py-2.5 text-xs font-bold" style={{ background: "#0c2e21", color: VG }}>✓ Profile live · Accepting bookings</div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4 pb-24 space-y-4">
          {/* ---------- HOME ---------- */}
          {vendorDashTab === "home" && (
            <>
              <div className="rounded-2xl p-5 flex items-center gap-5" style={{ background: VCARD }}>
                <div className="relative shrink-0">
                  <svg width="110" height="110" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="#283548" strokeWidth="10" />
                    <circle cx="60" cy="60" r="52" fill="none" stroke={VG} strokeWidth="10" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 52 * 0.78} ${2 * Math.PI * 52}`} transform="rotate(-90 60 60)" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-2xl font-black text-white">78%</div>
                    <div className="text-[9px] text-gray-400 font-bold">Profile Score</div>
                  </div>
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  {[["✓", "Business info complete", true], ["✓", "Packages added", true], ["✓", "Availability set", true],
                    ["○", "Add more photos", false], ["○", "Get 5+ reviews", false],
                    [v.deals?.trim() ? "✓" : "○", v.deals?.trim() ? "Deal added" : "Add a deal/promo", !!v.deals?.trim()],
                    ["○", "Connect bank account", false]].map(([i, t, done]) => (
                    <div key={t} className={`text-[11px] font-semibold ${done ? "text-white" : "text-gray-500"}`}>
                      <span style={done ? { color: VG } : {}}>{i}</span> {t}
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[[st.monthlyBookings, "Bookings", "this month"], [money(st.monthlyNet), "Earnings", "this month"], [st.profileViews, "Profile views", "last 30 days"]].map(([n, l, sub]) => (
                  <div key={l} className="rounded-2xl p-3.5 text-center" style={{ background: VCARD }}>
                    <div className="text-lg font-black text-white">{n}</div>
                    <div className="text-[10px] font-bold text-gray-400 mt-0.5">{l}</div>
                    <div className="text-[9px] text-gray-500">{sub}</div>
                  </div>
                ))}
              </div>
              <div className="text-sm font-black text-white mt-1">Upcoming bookings</div>
              {v.bookings.slice(0, 2).map((b) => (
                <div key={b.id} className="rounded-2xl p-4 border" style={{ background: VCARD, borderColor: "#283548" }}>
                  <div className="font-bold text-white text-sm">{b.eventType.split(" ")[0]} {b.hostName}'s {b.eventType.slice(b.eventType.indexOf(" ") + 1)}</div>
                  <div className="text-xs text-gray-400 mt-1">📅 {b.date} · {b.area} · {b.pkg}</div>
                  <div className="text-xs text-gray-400 mt-1">💰 Gross: {money(b.gross)} · <span className="font-bold" style={{ color: VG }}>Your take: {money(b.net)}</span> <span className="text-gray-500">(after 9% EZ platform fee)</span></div>
                  <div className="mt-2 inline-block text-[10px] font-bold px-2 py-1 rounded-full"
                    style={{ background: "rgba(0,184,112,0.15)", color: VG }}>
                    Deposit received ✓
                  </div>
                </div>
              ))}
              <button onClick={() => setVendorDashTab("bookings")} className="text-sm font-bold active:scale-95 transition" style={{ color: VG }}>See all bookings →</button>
              <div className="rounded-2xl p-4" style={{ background: "rgba(0,184,112,0.1)", border: `1px solid rgba(0,184,112,0.3)` }}>
                <div className="text-xs font-bold text-white">📊 {demand} hosts in Houston searched for {v.category} this week</div>
              </div>
            </>
          )}

          {/* ---------- BOOKINGS ---------- */}
          {vendorDashTab === "bookings" && (
            <>
              <div className="flex items-center justify-between">
                <button className="text-gray-500 p-1"><ChevronLeft size={18} /></button>
                <div className="text-sm font-black text-white">{monthName}</div>
                <button className="text-gray-500 p-1 rotate-180"><ChevronLeft size={18} /></button>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: 35 }, (_, i) => {
                  const day = i + 1;
                  const valid = day <= daysInMonth;
                  return (
                    <div key={i} className="aspect-square rounded-lg flex flex-col items-center justify-center text-[11px] font-bold"
                      style={{ background: valid ? VCARD : "transparent", color: valid ? "#94a3b8" : "transparent" }}>
                      {valid ? day : ""}
                      {valid && bookedDays.has(day) && <span className="w-1.5 h-1.5 rounded-full mt-0.5" style={{ background: VG }} />}
                    </div>
                  );
                })}
              </div>
              <div className="text-sm font-black text-white mt-1">All bookings ({v.bookings.length})</div>
              {v.bookings.map((b) => (
                <div key={b.id} className="rounded-2xl p-4 border" style={{ background: VCARD, borderColor: "#283548" }}>
                  <div className="font-bold text-white text-sm">{b.eventType} · {b.hostName}</div>
                  <div className="text-xs text-gray-400 mt-1">📅 {b.date} · {b.area} · {b.daysOut} days away</div>
                  <div className="text-xs text-gray-400 mt-0.5">🕕 {b.time} · 📍 {b.address} · 👥 {b.guests} guests</div>
                  <div className="text-xs text-gray-400 mt-0.5">Package: {b.pkg}</div>
                  {FeeBreak({ b })}
                  <div className="mt-2 pt-2 space-y-1 border-t text-xs" style={{ borderColor: "#283548" }}>
                    <div style={{ color: VG }} className="font-semibold">💰 Deposit: {money(b.depositAmount)} received ✓</div>
                    <div className="text-gray-400 font-semibold">📅 Balance: {money(b.balanceAmount)} releases {b.balanceReleaseDate}</div>
                    <div className="text-[10px] text-gray-500">Releases when host pays full balance · 14 days before event</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* ---------- EARNINGS ---------- */}
          {vendorDashTab === "earnings" && (
            <>
              <div className="rounded-2xl p-5 text-center" style={{ background: VCARD }}>
                <div className="text-4xl font-black" style={{ color: VG }}>{money(totalEarned)}</div>
                <div className="text-xs text-gray-400 mt-1">Total earned on EZ</div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                  <div className="text-[10px] font-bold text-gray-400">This Month</div>
                  <div className="text-xl font-black text-white mt-1">{money(st.monthlyNet)}</div>
                  <div className="text-xs font-black mt-1" style={{ color: up ? VG : "#EF4444" }}>{up ? "▲" : "▼"} vs last month</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                  <div className="text-[10px] font-bold text-gray-400">Last Month</div>
                  <div className="text-xl font-black text-white mt-1">{money(st.lastMonthNet)}</div>
                </div>
              </div>
              <div className="text-sm font-black text-white">Pending payouts</div>
              <div className="rounded-2xl p-4 space-y-2" style={{ background: VCARD }}>
                {v.bookings.map((b) => (
                  <div key={b.id + "b"} className="text-xs font-semibold text-gray-400">📅 {money(b.balanceAmount)} balance · releases {b.balanceReleaseDate}</div>
                ))}
              </div>
              <div className="text-sm font-black text-white">Transactions</div>
              {v.bookings.map((b) => (
                <div key={b.id + "t"} className="rounded-xl px-4 py-3 flex items-center gap-3" style={{ background: VCARD }}>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate">{b.eventType.split(" ")[0]} {b.hostName} · {b.date}</div>
                    <div className="text-[11px] text-gray-400">{b.pkg} · Deposit</div>
                  </div>
                  <div className="text-sm font-black shrink-0" style={{ color: VG }}>+{money(b.depositAmount)}</div>
                </div>
              ))}
              <div className="rounded-2xl p-4 text-center" style={{ background: VCARD }}>
                <div className="text-xs font-bold text-gray-400">🏦 Connect your bank account to receive payouts</div>
                <button onClick={() => ok("Bank connections coming soon — you'll be notified when this launches ✓")}
                  className="mt-2.5 px-5 py-2.5 rounded-xl text-xs font-bold border active:scale-95 transition"
                  style={{ borderColor: VG, color: VG }}>
                  Connect Bank →
                </button>
              </div>
            </>
          )}

          {/* ---------- PROFILE ---------- */}
          {vendorDashTab === "profile" && (
            <>
              <div className="rounded-2xl overflow-hidden" style={{ background: VCARD }}>
                <div className="h-24 flex items-center justify-center text-5xl" style={{ background: `linear-gradient(135deg, ${v.g[0]}, ${v.g[1]})` }}>{v.emoji}</div>
                <div className="p-4">
                  <div className="text-xl font-black text-white">{v.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{v.category} · ⭐ {v.rating} · {v.reviews} reviews</div>
                  <span className="inline-block mt-2 text-[10px] font-black px-2 py-1 rounded-full" style={{ background: "rgba(0,184,112,0.15)", color: VG }}>✓ Verified EZ Business</span>
                </div>
              </div>
              <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-black text-white">About</div>
                  <button onClick={() => ok("Profile editing coming soon ✓")} className="text-xs font-bold" style={{ color: VG }}>Edit</button>
                </div>
                <div className="text-xs text-gray-400 mt-2 leading-relaxed">{v.bio}</div>
              </div>
              <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-black text-white">Packages</div>
                  <button onClick={() => ok("Package editing coming soon ✓")} className="text-xs font-bold" style={{ color: VG }}>Edit</button>
                </div>
                {v.packages.map((pkg) => (
                  <div key={pkg.n} className="flex justify-between py-2 border-t text-sm" style={{ borderColor: "#283548" }}>
                    <span className="font-semibold text-white">{pkg.n}</span>
                    <span className="font-black" style={{ color: VG }}>{money(pkg.p)}</span>
                  </div>
                ))}
                <button onClick={() => ok("Package editing coming soon ✓")} className="mt-1 text-xs font-bold" style={{ color: VG }}>+ Add Package</button>
              </div>
              <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                <div className="text-sm font-black text-white mb-2.5">Photos</div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[0, 1, 2].map((i) => (
                    <button key={i} onClick={() => ok("Photo uploads coming soon ✓")}
                      className="aspect-square rounded-xl border-2 border-dashed flex items-center justify-center text-xl active:scale-95 transition" style={{ borderColor: "#334155" }}>📷</button>
                  ))}
                </div>
                <div className="text-[11px] font-bold mt-2" style={{ color: "#F59E0B" }}>Add photos to increase bookings by up to 3×</div>
              </div>
              <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                <div className="text-sm font-black text-white mb-2">Deals</div>
                {v.deals?.trim() ? (
                  <span className="inline-block text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: "rgba(0,184,112,0.15)", color: VG }}>🏷️ {v.deals}</span>
                ) : (
                  <button onClick={() => ok("Deal editing coming soon ✓")} className="text-xs font-bold" style={{ color: VG }}>+ Add a deal</button>
                )}
              </div>
              <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                <div className="text-sm font-black text-white">⭐ {v.rating} ({v.reviews} reviews)</div>
                <div className="text-xs text-gray-400 mt-1.5 leading-relaxed">Get more reviews by delivering great experiences. EZ automatically requests reviews after every event.</div>
                <button onClick={() => ok("Reviews dashboard coming soon ✓")} className="mt-2 text-xs font-bold" style={{ color: VG }}>View all reviews →</button>
              </div>
              <div className="rounded-2xl p-4" style={{ background: VCARD }}>
                <div className="text-sm font-black text-white mb-2">Availability</div>
                <div className="flex gap-1.5 flex-wrap">
                  {(v.availability?.days?.length ? v.availability.days : ["FR", "SA", "SU"]).map((day) => (
                    <span key={day} className="text-[10px] font-black px-2.5 py-1 rounded-full" style={{ background: "rgba(0,184,112,0.15)", color: VG }}>{day}</span>
                  ))}
                </div>
                <div className="text-xs text-gray-400 mt-2">Hours: {v.openTime && v.closeTime ? `${v.openTime} – ${v.closeTime}` : "10:00 AM – 10:00 PM"}</div>
                <div className="text-xs text-gray-400 mt-0.5">Max bookings/day: {v.availability?.maxPerDay || 2}</div>
                <button onClick={() => ok("Availability editing coming soon ✓")} className="mt-2 text-xs font-bold" style={{ color: VG }}>Edit availability →</button>
              </div>
            </>
          )}
        </div>

        {/* bottom nav */}
        <div className="fixed bottom-0 left-0 right-0 flex border-t" style={{ background: VNAVY, borderColor: "#1e2a3d" }}>
          {vTab("home", "Home")}
          {vTab("bookings", "Bookings")}
          {vTab("earnings", "Earnings")}
          {vTab("profile", "Profile")}
        </div>
      </div>
    );
  };

  const renderVendorScreen = () => {
    if (vendorScreen === "vendorSignIn") return VendorSignInScreen();
    if (vendorScreen === "vendorSignup") return VendorSignupScreen();
    if (vendorScreen === "vendorDash") return VendorDashScreen();
    return null;
  };

  const renderScreen = () => {
    if (vendorMode) return renderVendorScreen();


    if (screen === "landing") return (
      <BrightShell>
        <div className="flex-1 flex flex-col items-center justify-center px-8 -mt-10">
          <div className="text-8xl font-black tracking-tight">EZ</div>
          <div className="mt-3 text-xl font-medium opacity-90">Plan it with EZ</div>
        </div>
        <div className="px-8 pb-14">
          <div className="text-[11px] text-center mb-3 opacity-60" style={{ color: theme.text }}>
            EZ connects you with independent vendors and is not responsible for vendor performance.
          </div>
          {NextBtn({ label: "Get Started Now", onClick: () => setScreen("auth") })}
        </div>
      </BrightShell>
    );

    if (screen === "auth") return (
      <BrightShell back={() => setScreen("landing")}
        topRight={
          <button onClick={() => { setVendorMode(true); setVendorScreen("vendorSignIn"); }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full font-bold text-sm active:scale-95 transition shadow-lg whitespace-nowrap"
            style={{ background: "rgba(255,255,255,0.95)", color: C }}>
            🏪 List Your Business →
          </button>
        }>
        <div className="flex-1 px-8 pt-6">
          <div className="text-5xl font-black">EZ</div>
          <div className="mt-8 text-3xl font-bold flex items-center gap-2">Welcome! <PartyPopper size={28} /></div>
          <div className="mt-1 opacity-90">Let's get your party started</div>
          <div className="mt-8 space-y-3">
            {["Email", "Phone number", "Password"].map((p) => (
              <input key={p} placeholder={p} type={p === "Password" ? "password" : "text"}
                className="w-full px-5 py-4 rounded-2xl text-gray-800 placeholder-gray-400 outline-none bg-white" />
            ))}
          </div>
          <div className="mt-6">
            {NextBtn({ label: "Sign Up", onClick: () => setScreen("hub") })}
          </div>
          <div className="mt-5 text-center text-sm opacity-90">
            Already have an account? <button onClick={() => setScreen("hub")} className="underline font-bold">Sign In</button>
          </div>
          <div className="mt-3 text-center text-sm opacity-90">
            Already a vendor?{" "}
            <button onClick={() => { setVendorMode(true); setVendorScreen("vendorSignIn"); }} className="underline font-bold">
              Sign in here
            </button>
          </div>
        </div>
      </BrightShell>
    );

    if (screen === "hub") return (
      <div className="min-h-screen bg-white flex flex-col relative">
        {/* Three-zone top bar: wordmark · EZ Cash balance · alerts/settings */}
        <div className="px-5 pt-14 pb-3.5 flex items-center justify-between gap-3 border-b border-gray-100">
          <span className="text-3xl font-black shrink-0" style={{ color: C }}>EZ</span>
          <button onClick={() => setShowEzLedger(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full font-black text-sm shadow-md active:scale-95 transition whitespace-nowrap"
            style={{ background: C, color: CT }}>
            💰 EZ Cash · {money(ezBalance)}
          </button>
          <div className="flex items-center gap-3.5 shrink-0">
            <button onClick={() => { setShowNotifs(true); setNotifCount(0); }} className="relative text-gray-400 active:scale-90 transition">
              <Bell size={23} />
              {notifCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />}
            </button>
            <button onClick={() => setShowSettings(true)} className="text-gray-400 active:scale-90 transition">
              <Settings size={23} />
            </button>
          </div>
        </div>
        <div className="px-6 flex items-center justify-between">
          <span className="text-2xl font-extrabold text-gray-900">Your Events</span>
          {bookedEvents.length > 0 && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: CS, color: CD }}>
              {bookedEvents.length} of {MAX_EVENTS}
            </span>
          )}
        </div>
        <div className="flex-1 px-6 pt-5 space-y-3 overflow-y-auto">
          {bookedEvents.length === 0 && (
            <div className="h-48 flex items-center justify-center text-gray-300 text-sm text-center px-8">
              No events yet — let's plan your first one!
            </div>
          )}
          {planningResume && event.type && (
            <button onClick={() => { setScreen(planningResume.screen); setCatIndex(planningResume.catIndex); setDetailVendor(planningResume.detailVendor); setPlanningResume(null); }}
              className="w-full text-left rounded-2xl p-5 shadow-md border-2 active:scale-95 transition mb-1"
              style={{ background: C, color: CT, borderColor: CD }}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-black uppercase tracking-wider opacity-80 mb-1">In Progress</div>
                  <div className="text-lg font-black">{eventEmoji} {eventName || autoName}</div>
                  <div className="text-xs opacity-80 mt-0.5">{cartTotal > 0 ? `${money(cartTotal)} in cart · tap to resume` : "Tap to resume planning"}</div>
                </div>
                <div className="text-3xl opacity-30">🎉</div>
              </div>
              <div className="mt-3 inline-block bg-white/20 rounded-full px-4 py-1.5 text-xs font-bold">Resume →</div>
            </button>
          )}
          {bookedEvents.map((ev, i) => {
            const days = daysUntil(ev.date);
            const pif = !!ev.paidInFull;
            return (
              <div key={i} onClick={() => openFolder(i)} role="button" tabIndex={0}
                className="w-full text-left rounded-2xl p-5 shadow-md border border-gray-100 active:scale-95 transition cursor-pointer"
                style={{ background: CS }}>
                <div className="text-lg font-bold text-gray-900">{ev.emoji} {ev.name}</div>
                {ev.coHost && (() => {
                  const av = coHostAvatar(ev.coHost.name);
                  return (
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="relative shrink-0">
                        <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[8px] font-black border-2 border-white shadow-sm" style={{ background: av.color }}>{av.initials}</span>
                        {ev.coHostActive && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white" style={{ background: "#16a34a" }} />}
                      </span>
                      <span className="text-xs font-semibold text-gray-500">🤝 {ev.coHostActive ? `${ev.coHost.name} is planning with you` : `Planning with ${ev.coHost.name}`}</span>
                      {CoHostBadge({ permission: ev.coHost.permission })}
                    </div>
                  );
                })()}
                <div className="text-sm text-gray-500 mt-1">
                  {ev.startTime ? `${ev.date} at ${ev.startTime.label}` : `${ev.date}, ${yearFor(ev.date)}`} · {ev.area} · {flatVendors(ev).length} vendors booked
                </div>
                <div className="text-xs font-semibold mt-1.5 flex items-center gap-2 flex-wrap" style={{ color: CD }}>
                  <span>{days} days away · {money(ev.total)}</span>
                  {ev.guestData && <span className="opacity-70">· {ev.guestData.going} going</span>}
                  {pif && <span className="font-semibold" style={{ color: "#15803D" }}>· Paid in full ✓</span>}
                </div>
                {AddToPartySection({ idx: i, ev, days, wrapCls: "mt-3", btnCls: "py-3", stop: true })}
              </div>
            );
          })}
        </div>
        <div className="pb-16 pt-4 flex flex-col items-center">
          <button onClick={startNewEvent}
            className="w-16 h-16 rounded-full flex items-center justify-center shadow-xl active:scale-90 transition"
            style={{ background: C, color: CT, opacity: bookedEvents.length >= MAX_EVENTS ? 0.5 : 1 }}>
            <Plus size={32} />
          </button>
          <div className="mt-2 font-semibold text-gray-600">New Event</div>
        </div>

        {showSettings && (
          <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-50" onClick={() => setShowSettings(false)}>
            <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
              <div className="text-xl font-black text-gray-900 mb-4">Settings</div>
              <div className="rounded-2xl p-4 mb-3 text-sm font-medium" style={{ background: CS, color: CD }}>
                🎨 EZ picks a fresh color every time you close & reopen the app. Today's vibe: <b>{theme.name}</b>
              </div>
              {bookedEvents.length > 0 ? (
                <div className="space-y-2.5">
                  {bookedEvents.map((ev, i) => (
                    <button key={i} onClick={() => {
                      if (!window.confirm('Delete this event? This cannot be undone.')) return;
                      deleteEvent(i);
                    }}
                      className="w-full rounded-2xl py-3.5 px-4 font-bold text-red-500 border-2 border-red-100 bg-red-50 flex items-center justify-center gap-2 active:scale-95 transition text-sm">
                      <Trash2 size={16} /> Cancel & delete "{ev.name}"
                    </button>
                  ))}
                  <div className="text-[11px] text-gray-400 text-center px-4">
                    Cancellation policy: {CANCELLATION_POLICY_COPY}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-400 text-center py-3">No events to manage yet.</div>
              )}
              <button onClick={() => setShowSettings(false)}
                className="w-full rounded-2xl py-3.5 font-bold text-gray-500 mt-3 bg-gray-50 active:scale-95 transition">
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    );

    // ---------- Co-Host choice: solo vs collaborative planning ----------
    if (screen === "coHostChoice") return (
      <BrightShell back={() => setScreen("hub")} extras={planningExtras}>
        <div className="flex-1 px-7 pt-2 overflow-y-auto pb-4">
          <div className="text-3xl font-black mb-1">EZ</div>
          <div className="text-sm font-bold opacity-80">New Event</div>
          <div className="text-2xl font-bold mt-8 mb-1">How are you planning this?</div>
          <div className="text-sm opacity-80 mb-7">You can always add a Co-Host later</div>
          <div className="space-y-3">
            <button onClick={() => { setEvent({ ...event, coHost: null }); setScreen("qType"); }}
              className="w-full bg-white rounded-2xl p-5 text-left shadow-sm active:scale-95 transition">
              <div className="text-3xl">🎉</div>
              <div className="text-lg font-black text-gray-900 mt-2">Just Me</div>
              <div className="text-xs text-gray-400 mt-0.5">Plan your event start to finish</div>
            </button>
            <button onClick={() => { setCoHostStep(1); setCoHostPermission(null); setScreen("coHostSetup"); }}
              className="w-full bg-white rounded-2xl p-5 text-left shadow-sm active:scale-95 transition">
              <div className="text-3xl">🤝</div>
              <div className="text-lg font-black text-gray-900 mt-2">With a Co-Host</div>
              <div className="text-xs text-gray-400 mt-0.5">Plan together with someone else</div>
              <span className="inline-block mt-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: CS, color: CD }}>
                Up to 1 Co-Host · More coming soon
              </span>
            </button>
          </div>
        </div>
      </BrightShell>
    );

    // ---------- Co-Host setup: permissions, then invite ----------
    if (screen === "coHostSetup") return (
      <BrightShell back={() => (coHostStep === 1 ? setScreen("coHostChoice") : setCoHostStep(1))} step={`Step ${coHostStep} of 2`} extras={planningExtras}>
        <div className="flex-1 px-7 pt-2 overflow-y-auto pb-4">
          <div className="text-3xl font-black mb-1">EZ</div>
          {coHostStep === 1 ? (
            <>
              <div className="text-2xl font-bold mt-4 mb-6">What can your Co-Host do?</div>
              <div className="space-y-3">
                <button onClick={() => setCoHostPermission("view")}
                  className="w-full bg-white rounded-2xl p-4 text-left shadow-sm transition active:scale-[0.98] flex items-center gap-3 border-2"
                  style={{ borderColor: coHostPermission === "view" ? "#1A1A2E" : "rgba(255,255,255,0)" }}>
                  <span className="text-2xl shrink-0">👀</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-black text-gray-900">View Only</div>
                    <div className="text-xs text-gray-400 mt-0.5">They can see your vendors, guests, and budget — but can't make changes</div>
                  </div>
                  {RadioDot({ on: coHostPermission === "view" })}
                </button>
                <div>
                  <button onClick={() => setCoHostPermission("full")}
                    className="w-full bg-white rounded-2xl p-4 text-left shadow-sm transition active:scale-[0.98] flex items-center gap-3 border-2"
                    style={{ borderColor: coHostPermission === "full" ? "#1A1A2E" : "rgba(255,255,255,0)" }}>
                    <span className="text-2xl shrink-0">✏️</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-gray-900">Full Access</div>
                      <div className="text-xs text-gray-400 mt-0.5">Full vendor access — they can browse, suggest vendors, and help decide · Coming soon</div>
                    </div>
                    {RadioDot({ on: coHostPermission === "full" })}
                  </button>
                  <div className="text-xs opacity-75 mt-1.5 ml-1">Full Access Co-Hosts can suggest vendors and message you directly · Budget override coming soon</div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="text-2xl font-bold mt-4 mb-1">Invite your Co-Host</div>
              <div className="text-sm opacity-80 mb-6">They'll join when ready — you start planning right now</div>
              <input value={coHostInput} onChange={(e) => setCoHostInput(e.target.value)}
                placeholder="Name or phone number"
                className="w-full px-5 py-4 rounded-2xl text-gray-800 placeholder-gray-400 outline-none bg-white text-base font-bold" />
              <div className="text-xs font-bold opacity-90 mt-6 mb-3">Or share an invite link:</div>
              {ShareGrid({ variant: "bright", copyMsg: "Co-Host link copied! 🔗", labelCls: "text-[9px]" })}
            </>
          )}
        </div>
        <div className="px-7 pb-10 pt-4">
          {coHostStep === 1
            ? NextBtn({ label: "Set Permissions →", onClick: () => setCoHostStep(2), disabled: !coHostPermission })
            : (
              <>
                {NextBtn({ label: "Send Invite & Start Planning →", onClick: sendCoHostInvite })}
                <div className="text-xs opacity-75 text-center mt-3 px-4">They'll need an EZ account to accept — don't have one? They'll be prompted to create one.</div>
              </>
            )}
        </div>
      </BrightShell>
    );

    if (screen === "qType") return (
      <BrightShell back={() => setScreen("hub")} step="Step 1/5" extras={planningExtras}>
        <div className="flex-1 px-6 pt-2 overflow-y-auto pb-4">
          <div className="text-3xl font-black mb-1">EZ</div>
          <div className="text-2xl font-bold mt-3 mb-1">What are we celebrating?</div>
          <div className="text-sm opacity-80 mb-5">6 event types live now · 19 more on the way 🚀</div>
          <div className="grid grid-cols-2 gap-2.5">
            {EVENT_TYPES.map((t) => (
              <button key={t.n} disabled={!t.live}
                onClick={() => {
                  setEvent({ ...event, type: t.n });
                  const defaults = EVENT_TYPE_DEFAULTS[t.n];
                  if (defaults) {
                    // Pre-select only the default cats that are actually live; coming-soon defaults can't be checked yet
                    const liveOnly = defaults.filter((c) => LIVE_CATEGORIES.includes(c));
                    setSelectedTypes(liveOnly.length > 0 ? liveOnly : [...LIVE_CATEGORIES]);
                    // Reorder so recommended categories shop first, rest keep relative order
                    setCatOrder([...liveOnly, ...LIVE_CATEGORIES.filter((c) => !liveOnly.includes(c))]);
                  }
                }}
                className={`px-3 py-3.5 rounded-2xl text-left font-semibold text-sm transition active:scale-95 relative
                  ${event.type === t.n ? "ring-4 ring-white" : ""} ${!t.live ? "opacity-45" : ""}`}
                style={{ background: "rgba(255,255,255,0.92)", color: "#1A1A2E" }}>
                <div className="text-2xl mb-1">{t.e}</div>
                <div className="leading-tight">{t.n}</div>
                {!t.live && <div className="text-[9px] font-bold uppercase text-gray-400 mt-1">Coming soon</div>}
                {event.type === t.n && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: C }}>
                    <Check size={13} color="#fff" />
                  </span>
                )}
              </button>
            ))}
          </div>
          {/* Name it early — optional, autoName covers anyone who skips */}
          {event.type && (
            <div className="mx-0 mt-5 mb-1" style={{ animation: "ezSlideUp 0.25s ease-out" }}>
              <div className="text-xs font-black uppercase tracking-wider mb-2 opacity-80" style={{ color: theme.text }}>
                Give it a name
              </div>
              <input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder={autoName}
                maxLength={40}
                className="w-full px-5 py-4 rounded-2xl text-gray-800 placeholder-gray-400 outline-none text-base font-bold"
                style={{ background: "rgba(255,255,255,0.92)" }}
              />
              <div className="text-[10px] mt-1.5 opacity-70 text-right" style={{ color: theme.text }}>
                {eventName.length > 0 ? `${eventName.length}/40` : "Optional — we'll auto-fill if you skip"}
              </div>
            </div>
          )}
        </div>
        <div className="px-6 pb-10 pt-3">
          {NextBtn({ onClick: () => setScreen("qDate"), disabled: !event.type })}
        </div>
      </BrightShell>
    );

    if (screen === "qDate") {
      const m = event.month !== null ? MONTHS[event.month] : null;
      const firstDay = m ? new Date(m.year, m.idx, 1).getDay() : 0;
      const daysInMonth = m ? new Date(m.year, m.idx + 1, 0).getDate() : 0;
      return (
        <BrightShell back={() => (m ? setEvent({ ...event, month: null, date: "" }) : setScreen("qType"))} step="Step 2/5" extras={planningExtras}>
          <div className="flex-1 px-7 pt-2 overflow-y-auto pb-4">
            <div className="text-3xl font-black mb-1">EZ</div>
            {!m ? (
              <>
                <div className="text-2xl font-bold mt-4 mb-6">Which month is the party?</div>
                <div className="space-y-3">
                  {MONTHS.map((mo, i) => (
                    <button key={mo.name} onClick={() => setEvent({ ...event, month: i, date: "" })}
                      className="w-full px-5 py-5 rounded-2xl text-left font-bold text-lg flex items-center gap-3 transition active:scale-95"
                      style={{ background: "rgba(255,255,255,0.92)", color: "#1A1A2E" }}>
                      🗓️ {mo.name} 2026
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold mt-4 mb-5">Pick your {m.name} date</div>
                <div className="rounded-2xl p-5 bg-white text-gray-800">
                  <div className="font-bold text-center mb-3">{m.name} 2026</div>
                  <div className="grid grid-cols-7 gap-1 text-center text-sm">
                    {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i} className="font-bold text-gray-400">{d}</div>)}
                    {Array.from({ length: firstDay }, (_, i) => <div key={"blank" + i} />)}
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                      const label = `${m.name.slice(0, 3)} ${d}`;
                      return (
                        <button key={d}
                          onClick={() => { setEvent({ ...event, date: label }); if (!event.startTime) setTimePicker("start"); }}
                          className={`py-2 rounded-full font-medium transition ${event.date === label ? "text-white" : "hover:bg-gray-100"}`}
                          style={event.date === label ? { background: C } : {}}>
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {event.date && (
                  <>
                    <div className="mt-4 text-center font-bold">
                      🎉 {event.date}, {yearFor(event.date)}{event.startTime ? ` · ${timeRange(event)}` : ""}
                    </div>
                    {/* time pills — start required, end optional */}
                    <div className="mt-4 flex gap-2.5">
                      <button onClick={() => setTimePicker("start")}
                        className="flex-1 px-4 py-3 rounded-2xl text-left transition active:scale-95"
                        style={{ background: "rgba(255,255,255,0.92)" }}>
                        <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wide" style={{ color: C }}>
                          <Clock size={11} /> Starts at · required
                        </div>
                        <div className="font-bold text-sm mt-0.5" style={{ color: event.startTime ? "#1A1A2E" : "#9ca3af" }}>
                          {event.startTime?.label || "Pick a time"}
                        </div>
                      </button>
                      <button onClick={() => event.startTime && setTimePicker("end")}
                        className="flex-1 px-4 py-3 rounded-2xl text-left transition active:scale-95"
                        style={{ background: "rgba(255,255,255,0.92)", opacity: event.startTime ? 1 : 0.55 }}>
                        <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-gray-400">
                          <Clock size={11} /> Ends at · optional
                        </div>
                        <div className="font-bold text-sm mt-0.5" style={{ color: event.endTime ? "#1A1A2E" : "#9ca3af" }}>
                          {event.endTime?.label || "Add end time"}
                        </div>
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
          <div className="px-7 pb-10 pt-3">
            {NextBtn({ onClick: () => setScreen("qWhere"), disabled: !event.date || !event.startTime })}
          </div>

          {/* bottom-sheet time picker */}
          {timePicker && (
            <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setTimePicker(null)}>
              <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}
                style={{ animation: "ezSlideUp 0.3s ease-out" }}>
                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
                <div className="text-xl font-black text-gray-900">
                  {timePicker === "start" ? "What time does the party start?" : "What time does it wrap up?"}
                </div>
                <div className="text-xs text-gray-400 mt-0.5 mb-4">
                  {timePicker === "start" ? "Required — your vendors plan around the start time" : "Optional — skip it if the party's open-ended"}
                </div>
                {timePicker === "end" && (
                  <button onClick={() => { setEvent((ev) => ({ ...ev, endTime: null })); setTimePicker(null); }}
                    className="w-full mb-2.5 py-3 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-500 active:scale-95 transition">
                    No end time — keep it open
                  </button>
                )}
                <div className="grid grid-cols-3 gap-2">
                  {TIMES.filter((t) => timePicker === "start" || !event.startTime || t.val > event.startTime.val).map((t) => {
                    const sel = (timePicker === "start" ? event.startTime : event.endTime)?.val === t.val;
                    return (
                      <button key={t.val}
                        onClick={() => {
                          if (timePicker === "start") {
                            // If the new start pushes past an existing end time, clear the end
                            setEvent((ev) => ({ ...ev, startTime: t, endTime: ev.endTime && ev.endTime.val <= t.val ? null : ev.endTime }));
                            setTimePicker("end"); // guided flow: offer the optional end time right after
                          } else {
                            setEvent((ev) => ({ ...ev, endTime: t }));
                            setTimePicker(null);
                          }
                        }}
                        className="py-2.5 rounded-xl font-bold text-[13px] border-2 transition active:scale-95"
                        style={{ borderColor: sel ? C : "#f3f4f6", background: sel ? CS : "white", color: sel ? CD : "#374151" }}>
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </BrightShell>
      );
    }

    if (screen === "qWhere") return (
      <BrightShell back={() => setScreen("qDate")} step={`Step 3/5${stepContext}`} extras={planningExtras}>
        <div className="flex-1 px-7 pt-2">
          <div className="text-3xl font-black mb-1">EZ</div>
          <div className="text-2xl font-bold mt-4 mb-2">Where in Houston?</div>
          <div className="text-sm opacity-80 mb-5">Your area helps us match nearby vendors</div>
          <div className="flex items-center gap-2 bg-white rounded-2xl px-4 py-4 text-gray-500 mb-5">
            <Search size={18} /> <span className="text-sm">Enter zip code or neighborhood</span>
          </div>
          <div className="text-sm font-semibold opacity-90 mb-3">Popular areas:</div>
          <div className="grid grid-cols-2 gap-2">
            {AREAS.map((a) => (
              <button key={a} onClick={() => setEvent({ ...event, area: a })}
                className={`px-4 py-3 rounded-xl font-semibold text-sm transition active:scale-95 ${event.area === a ? "ring-4 ring-white" : ""}`}
                style={{ background: "rgba(255,255,255,0.92)", color: event.area === a ? C : "#1A1A2E" }}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <div className="px-7 pb-10 pt-4">
          {NextBtn({ onClick: () => setScreen("qGuests"), disabled: !event.area })}
        </div>
      </BrightShell>
    );

    if (screen === "qGuests") return (
      <BrightShell back={() => setScreen("qWhere")} step={`Step 4/5${stepContext}`} extras={planningExtras}>
        <div className="flex-1 px-7 pt-2 overflow-y-auto pb-4">
          <div className="text-3xl font-black mb-1">EZ</div>
          <div className="text-2xl font-bold mt-4 mb-5">How many guests?</div>

          {/* manual input — the primary way to set a number */}
          <input value={guestInput} onChange={(e) => onGuestType(e.target.value)}
            inputMode="numeric" pattern="[0-9]*"
            placeholder="Or type a number (max 250)"
            className="w-full px-5 py-4 rounded-2xl text-gray-800 placeholder-gray-400 outline-none bg-white text-center text-lg font-bold" />
          {guestMaxNote && (
            <div className="text-center text-xs font-semibold mt-1.5 opacity-90">Max 250 guests</div>
          )}

          {/* Big display with −10/+10 steppers — always in sync with input, slider, and quick picks */}
          <div className="flex items-center justify-center gap-4 mt-5 mb-5">
            <button onClick={() => syncGuestCount(guestCount - 10)} disabled={guestCount <= 1}
              className="w-14 h-14 rounded-full font-black text-base shrink-0 active:scale-90 transition disabled:opacity-30"
              style={{ background: "rgba(255,255,255,0.25)", color: CT }}>
              −10
            </button>
            <div className="text-center text-7xl font-black min-w-[150px]">{guestCount}</div>
            <button onClick={() => syncGuestCount(guestCount + 10)} disabled={guestCount >= 250}
              className="w-14 h-14 rounded-full font-black text-base shrink-0 active:scale-90 transition disabled:opacity-30"
              style={{ background: "rgba(255,255,255,0.25)", color: CT }}>
              +10
            </button>
          </div>

          {/* slider demoted to secondary — still fully synced */}
          <div className="opacity-75">
            <input type="range" min="1" max="250" value={guestCount}
              onChange={(e) => syncGuestCount(+e.target.value)}
              className="w-full accent-white" />
            <div className="flex justify-between text-[11px] opacity-80 mt-1"><span>1</span><span>250</span></div>
          </div>

          <div className="text-sm font-semibold opacity-90 mt-6 mb-3">Quick pick:</div>
          <div className="space-y-2">
            <div className="flex gap-2">
              {GUEST_PICKS.slice(0, 4).map((g) => (
                <button key={g} onClick={() => syncGuestCount(g)}
                  className="flex-1 py-3 rounded-xl font-bold transition active:scale-95"
                  style={{ background: guestCount === g ? "#FFFFFF" : "rgba(255,255,255,0.25)", color: guestCount === g ? C : CT }}>
                  {g}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {GUEST_PICKS.slice(4).map((g) => (
                <button key={g} onClick={() => syncGuestCount(g)}
                  className="flex-1 py-3 rounded-xl font-bold transition active:scale-95"
                  style={{ background: guestCount === g ? "#FFFFFF" : "rgba(255,255,255,0.25)", color: guestCount === g ? C : CT }}>
                  {g}{g === 200 ? "+" : ""}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="px-7 pb-10 pt-4">
          {NextBtn({ onClick: () => setScreen("qBudget") })}
        </div>
      </BrightShell>
    );

    if (screen === "qBudget") {
      const options = budgetOptionsFor(event.guests);
      return (
        <BrightShell back={() => setScreen("qGuests")} step={`Step 5/5${stepContext}`} extras={planningExtras}>
          <div className="flex-1 px-7 pt-2 overflow-y-auto pb-4">
            <div className="text-3xl font-black mb-1">EZ</div>
            <div className="text-2xl font-bold mt-4 mb-1">What's your budget?</div>
            <div className="text-sm opacity-80 mb-5 flex items-center gap-1.5">
              <Users size={14} /> Sized for your {event.guests}-guest party
            </div>
            <div className="space-y-2.5">
              {options.map((b) => (
                <button key={b.label} onClick={() => setEvent({ ...event, budget: b })}
                  className={`w-full px-5 py-3.5 rounded-2xl text-left font-semibold transition active:scale-95 flex items-center ${event.budget?.label === b.label ? "ring-4 ring-white" : ""}`}
                  style={{ background: "rgba(255,255,255,0.92)", color: "#1A1A2E" }}>
                  {b.label}
                  {event.budget?.label === b.label && <Check className="ml-auto" style={{ color: C }} />}
                </button>
              ))}
            </div>
          </div>
          <div className="px-7 pb-10 pt-3">
            {NextBtn({ label: "See Vendors →", onClick: () => setScreen("selector"), disabled: !event.budget })}
          </div>
        </BrightShell>
      );
    }

    if (screen === "selector") {
      const comingList = seeMore ? [...VENDOR_TYPES_COMING, ...VENDOR_TYPES_MORE] : VENDOR_TYPES_COMING;
      const liveRows = catOrder.filter((c) => !showFavCatsOnly || favCats.includes(c));
      const comingRows = comingList.filter((c) => !showFavCatsOnly || favCats.includes(c));
      const CatHeart = ({ cat }) => (
        <button onClick={(e) => { e.stopPropagation(); setFavCats((f) => f.includes(cat) ? f.filter((x) => x !== cat) : [...f, cat]); }}
          className="p-1.5 shrink-0 active:scale-90 transition">
          <Heart size={18} fill={favCats.includes(cat) ? C : "none"} color={favCats.includes(cat) ? C : "#9ca3af"} />
        </button>
      );
      return (
        <BrightShell extras={planningExtras} back={() => (addOnMode ? exitAddOn() : setScreen("qBudget"))}
          topRight={
            <button onClick={() => setShowFavCatsOnly(!showFavCatsOnly)}
              className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition"
              style={{ background: showFavCatsOnly ? "#FFFFFF" : "rgba(255,255,255,0.25)" }}>
              <Heart size={18} fill={showFavCatsOnly ? C : "none"} color={showFavCatsOnly ? C : CT} />
            </button>
          }>
          <div className="flex-1 px-7 pt-2 overflow-y-auto pb-4">
            {addOnMode && addOnEv && (
              <div className="mb-3 inline-block text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.92)", color: CD }}>
                Adding to: {addOnEv.name}
              </div>
            )}
            <div className="text-2xl font-extrabold leading-snug">{addOnMode ? "What do you want to add? 🎉" : "Perfect! Here's who can fit best 🎉"}</div>
            <div className="mt-1 mb-1 opacity-90 text-sm">{addOnMode ? "Tap a category to browse vendors for this event" : `Pick what you need for your ${event.type || "party"}:`}</div>
            {!addOnMode ? (
              <div className="mb-4 opacity-75 text-xs">Use ▲▼ to set the order you'll shop in · ♥ your go-to categories</div>
            ) : (
              <div className="mb-4 opacity-75 text-xs">Categories you've already booked stay open — add more food, more variety, whatever the party needs</div>
            )}
            {showFavCatsOnly && liveRows.length === 0 && comingRows.length === 0 && (
              <div className="text-center text-sm opacity-80 py-8">No favorite categories yet — tap a ♥ to save your go-tos.</div>
            )}
            <div className="space-y-2">
              {liveRows.map((t) => {
                const on = selectedTypes.includes(t);
                const orderIdx = catOrder.indexOf(t);
                const alreadyAdded = addOnMode && addOnEv && (addOnEv.vendors?.[t] || []).length > 0;
                if (addOnMode) return (
                  <button key={t} onClick={() => goBrowse(t, "selector")}
                    className="w-full px-4 py-3.5 rounded-xl flex items-center gap-2 font-semibold text-left transition active:scale-95"
                    style={{ background: "rgba(255,255,255,0.92)", color: "#1A1A2E" }}>
                    <span className="flex-1 text-sm">{t}</span>
                    {alreadyAdded && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ background: "#DCFCE7", color: "#15803D" }}>✓ Already added</span>
                    )}
                    <span className="text-gray-300 font-black shrink-0">→</span>
                  </button>
                );
                return (
                  <div key={t} className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2 font-semibold"
                    style={{ background: "rgba(255,255,255,0.92)", color: "#1A1A2E" }}>
                    <button onClick={() => setSelectedTypes((s) => on ? s.filter((x) => x !== t) : [...s, t])}
                      className="w-6 h-6 rounded-md flex items-center justify-center border-2 shrink-0 active:scale-90 transition"
                      style={{ borderColor: C, background: on ? C : "transparent" }}>
                      {on && <Check size={16} color="#fff" />}
                    </button>
                    <span className="flex-1 text-sm">{t}</span>
                    <div className="flex flex-col -my-1">
                      <button onClick={() => moveCat(t, -1)} disabled={orderIdx === 0}
                        className="p-0.5 text-gray-400 disabled:opacity-25 active:scale-90 transition"><ChevronUp size={16} /></button>
                      <button onClick={() => moveCat(t, 1)} disabled={orderIdx === catOrder.length - 1}
                        className="p-0.5 text-gray-400 disabled:opacity-25 active:scale-90 transition"><ChevronDown size={16} /></button>
                    </div>
                    {CatHeart({ cat: t })}
                  </div>
                );
              })}
              {comingRows.map((t) => (
                <div key={t} className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2 font-semibold opacity-60"
                  style={{ background: "rgba(255,255,255,0.92)", color: "#1A1A2E" }}>
                  <span className="w-6 h-6 rounded-md border-2 shrink-0" style={{ borderColor: "#d1d5db" }} />
                  <span className="flex-1 text-sm">{t}</span>
                  <span className="text-[9px] font-bold uppercase text-gray-400 shrink-0">Coming soon</span>
                  {CatHeart({ cat: t })}
                </div>
              ))}
            </div>
            {!seeMore && !showFavCatsOnly && (
              <button onClick={() => setSeeMore(true)}
                className="w-full mt-3 py-3 rounded-xl font-bold text-sm transition active:scale-95"
                style={{ background: "rgba(255,255,255,0.25)", color: CT }}>
                See More Options ({VENDOR_TYPES_MORE.length}) ↓
              </button>
            )}
          </div>
          <div className="px-7 pb-10 pt-3">
            {NextBtn({ label: addOnMode ? "Browse Vendors →" : "Start Planning →", onClick: () => { pushHistory("selector", activeCats[0]); setCatIndex(0); setScreen("browse"); }, disabled: activeCats.length === 0 })}
          </div>
        </BrightShell>
      );
    }

    if (screen === "browse") {
      const list = sortedVendors(currentCat);
      const nonSponsored = showFavVendorsOnly ? list : list.slice(2);
      const bestValueId = nonSponsored.length ? nonSponsored.reduce((a, b) => (a.start <= b.start ? a : b)).id : null;
      const mostPopularId = nonSponsored.length ? nonSponsored.reduce((a, b) => (a.reviews >= b.reviews ? a : b)).id : null;
      const isQtyCat = QUANTITY_CATS.includes(currentCat);
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-3 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={goBack} className="text-gray-400"><ChevronLeft size={24} /></button>
                <span className="text-xl font-black text-gray-900 uppercase tracking-wide">{currentCat}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {PlanningBell({ variant: "dark" })}
                {PlanningHome({ variant: "dark" })}
                {cartTotal > 0 && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: CS, color: CD }}>
                    Cart: {money(cartTotal)}
                  </span>
                )}
                <button onClick={() => setShowFavVendorsOnly(!showFavVendorsOnly)}
                  className="w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition"
                  style={{ background: showFavVendorsOnly ? C : "#f3f4f6" }}>
                  <Heart size={15} fill={showFavVendorsOnly ? "#fff" : "none"} color={showFavVendorsOnly ? "#fff" : "#9ca3af"} />
                </button>
                {!addOnMode && (
                  <button onClick={skipForNow} className="text-xs text-gray-400 underline whitespace-nowrap">Skip for now</button>
                )}
              </div>
            </div>
            <div className="text-xs text-gray-400 mt-1 ml-8 truncate">
              {event.date}, {yearFor(event.date)}{event.startTime ? ` · ${event.startTime.label}` : ""} · {event.area} · {event.guests} guests{budget?.max ? ` · ${budget.label} budget` : ""}{!addOnMode && perPersonCost ? <span className="font-bold" style={{ color: C }}>{` · ${money(perPersonCost)}/${isKidsParty ? "child" : "guest"}`}</span> : null}{addOnMode && addOnEv?.eventAddress ? ` · 📍 ${addOnEv.eventAddress.slice(0, 25)}${addOnEv.eventAddress.length > 25 ? "…" : ""}` : ""}
            </div>
            {isQtyCat && (
              <div className="text-[11px] mt-1 ml-8 font-semibold" style={{ color: C }}>
                Mix & match — order from multiple {currentCat.toLowerCase()} vendors 🍽️
              </div>
            )}
            {addOnMode && addOnEv && (
              <div className="mt-2 ml-8 inline-block text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: CS, color: CD }}>
                Adding to: {addOnEv.name}
              </div>
            )}
          </div>
          {!addOnMode && ProgressBar({})}
          <div className="bg-white px-5 py-2.5 flex gap-4 text-sm text-gray-500 border-b border-gray-100">
            <span className="flex items-center gap-1.5"><Search size={15} /> Search</span>
            <span className="flex items-center gap-1.5"><SlidersHorizontal size={15} /> Filter</span>
            {showFavVendorsOnly && <span className="ml-auto text-xs font-bold self-center" style={{ color: C }}>♥ Favorites only</span>}
          </div>
          <div ref={browseScrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4 pb-32">
            {list.length === 0 && (
              <div className="text-center text-gray-400 text-sm py-12">
                {showFavVendorsOnly ? (
                  <>No favorites in {currentCat} yet.<br />
                    <button onClick={() => setShowFavVendorsOnly(false)} className="underline mt-2 font-semibold" style={{ color: C }}>Show all vendors</button></>
                ) : "No vendors here yet."}
              </div>
            )}
            {list.map((v, i) => {
              const badges = [];
              if (v.id === mostPopularId) badges.push({ t: `Most Popular in ${event.area}`, bg: CS, fg: CD });
              if (v.rating >= 4.8) badges.push({ t: "Top Rated", bg: "#FEF3C7", fg: "#B45309" });
              if (v.id === bestValueId) badges.push({ t: "Best Value", bg: "#DCFCE7", fg: "#15803D" });
              const inCartQty = vendorQtyInCart(currentCat, v.id);
              return (
                <button key={v.id} onClick={() => { setDetailVendor(v); setScreen("detail"); }}
                  className="w-full text-left bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 active:scale-[0.98] transition relative">
                  {Hero({ v })}
                  {!showFavVendorsOnly && v.sp && i < 2 && SponsoredBadge()}
                  {inCartQty > 0 && (
                    <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full text-white shadow-md"
                      style={{ background: C, top: !showFavVendorsOnly && v.sp && i < 2 ? "2.6rem" : "0.75rem" }}>
                      ✓ In cart{inCartQty > 1 ? ` ×${inCartQty}` : ""}
                    </span>
                  )}
                  <span onClick={(e) => { e.stopPropagation(); setFavVendors((f) => f.includes(v.id) ? f.filter((x) => x !== v.id) : [...f, v.id]); }}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center">
                    <Heart size={18} fill={favVendors.includes(v.id) ? C : "none"} color={favVendors.includes(v.id) ? C : "#9ca3af"} />
                  </span>
                  <div className="p-4">
                    {badges.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {badges.slice(0, 2).map((b) => (
                          <span key={b.t} className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: b.bg, color: b.fg }}>{b.t}</span>
                        ))}
                      </div>
                    )}
                    <div className="font-extrabold text-gray-900 text-xl leading-tight">{v.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{v.cap}</div>
                    <div className="text-[10px] text-gray-300 mt-0.5">Sample vendor · Demo only</div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700 bg-gray-100 rounded-full px-2.5 py-1">
                        <Star size={13} fill="#facc15" color="#facc15" /> {v.rating} <span className="text-gray-400 font-normal">({v.reviews})</span>
                      </span>
                      <span className="text-xs text-gray-400">{v.dist}</span>
                    </div>
                    <div className="mt-2.5">
                      <span className="inline-block text-sm font-bold px-3 py-1 rounded-full" style={{ background: CS, color: CD }}>
                        From {money(v.start)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {addOnMode ? AddOnBar() : NicePickBar()}
        </div>
      );
    }

    if (screen === "detail" && detailVendor) {
      const v = detailVendor;
      const isQtyCat = QUANTITY_CATS.includes(currentCat);
      const showDelivery = isQtyCat;
      const vendorLimit = stock[v.id];
      const vendorInCart = addOnMode
        ? addOnCart.filter((x) => x.vendor.id === v.id).reduce((s, x) => s + x.qty, 0)
        : vendorQtyInCart(currentCat, v.id);
      const pkgHint = isQtyCat
        ? "Use + / − to set quantities for your party"
        : addOnMode
          ? "Tap a package to add it to this event — paid in full at checkout"
          : "Tap a package to add it to your party";
      const left = vendorLimit !== undefined ? vendorLimit - vendorInCart : null;
      return (
        <div className="min-h-screen bg-white flex flex-col">
          <div className="relative">
            {Hero({ v, h: "h-60" })}
            <button onClick={() => setScreen("browse")}
              className="absolute top-12 left-4 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center"><X size={20} /></button>
            <div className="absolute top-12 right-4 flex items-center gap-2">
              {PlanningBell({ variant: "photo" })}
              {PlanningHome({ variant: "photo" })}
              <button onClick={() => setFavVendors((f) => f.includes(v.id) ? f.filter((x) => x !== v.id) : [...f, v.id])}
                className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center active:scale-90 transition">
                <Heart size={18} fill={favVendors.includes(v.id) ? "#fff" : "none"} color="#fff" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto pb-32">
            <div className="px-5 pt-4">
              <div className="text-2xl font-black text-gray-900">{v.name}</div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700 bg-gray-100 rounded-full px-2.5 py-1">
                  <Star size={13} fill="#facc15" color="#facc15" /> {v.rating} <span className="text-gray-400 font-normal">({v.reviews})</span>
                </span>
                <span className="text-xs text-gray-400">{v.dist}</span>
              </div>
              <div className="text-xs text-gray-400 mt-1.5">{v.cap} · Serves: {v.areas.length === 6 ? "All of Houston" : v.areas.join(" · ")}</div>
              {showDelivery && v.del !== undefined && (
                <div className="mt-3 inline-flex rounded-full bg-gray-100 p-1 text-sm font-semibold">
                  {v.del ? (
                    <>
                      <span className="px-4 py-1.5 rounded-full bg-white shadow-sm">Delivery</span>
                      <span className="px-4 py-1.5 text-gray-400">Pickup</span>
                    </>
                  ) : (
                    <span className="px-4 py-1.5 rounded-full bg-white shadow-sm">On-site service only</span>
                  )}
                </div>
              )}
              <div className="text-sm text-gray-500 mt-2">{v.min}</div>
              {isQtyCat && left !== null && (
                <div className={`text-xs font-bold mt-1.5 ${left <= 2 ? "text-red-500" : "text-gray-400"}`}>
                  {left <= 0 ? "🚫 Sold out for your date" : `🔥 ${left} order${left === 1 ? "" : "s"} left for your date`}
                </div>
              )}
            </div>

            {v.promo && (
              <div className="px-5 mt-4">
                <div className="rounded-xl px-4 py-3 text-sm font-semibold flex items-center gap-2" style={{ background: CS, color: CD }}>
                  🎉 {v.promo}
                </div>
              </div>
            )}

            <div className="px-5 mt-6">
              <div className="text-[10px] text-gray-400 italic mb-1">Sample pricing — not a real quote or offer.</div>
              <div className="font-black text-gray-900 mb-1">PACKAGES</div>
              <div className="text-xs text-gray-400 mb-3">{pkgHint}</div>
              <div className="space-y-3">
                {v.packages.map((p) => {
                  const qty = addOnMode ? addOnQtyFor(v, p) : pkgQtyInCart(currentCat, v.id, p.n);
                  const picked = addOnMode ? qty > 0 : (catItems(currentCat)[0]?.vendor.id === v.id && catItems(currentCat)[0]?.pkg.n === p.n);
                  return isQtyCat ? (
                    <div key={p.n}
                      className="w-full rounded-2xl border-2 px-4 py-4 flex items-center justify-between gap-3"
                      style={{ borderColor: qty > 0 ? C : CS }}>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-gray-900">{p.n}</div>
                        <div className="font-semibold mt-0.5" style={{ color: C }}>
                          {money(p.p)}{qty > 1 ? ` × ${qty} = ${money(p.p * qty)}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {qty > 0 && (
                          <>
                            <button onClick={() => (addOnMode ? decAddOn(v, p) : decrementItem(v, p))}
                              className="w-9 h-9 rounded-full flex items-center justify-center border-2 active:scale-90 transition"
                              style={{ borderColor: C, color: C }}>
                              <Minus size={16} />
                            </button>
                            <span className="font-black text-gray-900 w-5 text-center">{qty}</span>
                          </>
                        )}
                        <button onClick={() => (addOnMode ? incAddOn(v, p) : incrementItem(v, p))}
                          className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition"
                          style={{ background: C, color: CT, opacity: left !== null && left <= 0 ? 0.4 : 1 }}>
                          <Plus size={18} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button key={p.n} onClick={() => (addOnMode ? addSingleAddOn(v, p) : setSingleVendor(v, p))}
                      className="w-full text-left rounded-2xl border-2 px-4 py-4 transition active:scale-[0.97] flex items-center justify-between"
                      style={{ borderColor: picked ? C : CS }}>
                      <div>
                        <div className="font-bold text-gray-900">{p.n}</div>
                        <div className="font-semibold mt-0.5" style={{ color: C }}>{money(p.p)}</div>
                      </div>
                      <span className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-full shrink-0" style={{ background: C, color: CT }}>
                        {picked
                          ? <><Check size={14} /> Added</>
                          : <><Plus size={14} /> Add to Party</>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-5 mt-7">
              <div className="font-black text-gray-900 mb-3">📸 GALLERY</div>
              <div className="flex gap-2 overflow-x-auto">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-28 h-24 rounded-xl shrink-0 flex items-center justify-center text-3xl"
                    style={{ background: `linear-gradient(135deg, ${v.g[0]}88, ${v.g[1]}88)` }}>{v.e}</div>
                ))}
              </div>
            </div>

            <div className="px-5 mt-7">
              <div className="text-[10px] text-gray-400 italic mb-1">Ratings and reviews are simulated sample data.</div>
              <div className="font-black text-gray-900 mb-3">⭐ REVIEWS ({v.reviews})</div>
              <div className="rounded-2xl bg-gray-50 p-4">
                <div className="flex gap-0.5 mb-1.5">{[...Array(5)].map((_, i) => <Star key={i} size={13} fill="#facc15" color="#facc15" />)}</div>
                <div className="text-sm text-gray-700">"{v.rev.t}"</div>
                <div className="text-xs text-gray-400 mt-2 font-semibold">— Sample review</div>
              </div>
              <div className="text-center text-sm mt-3 font-semibold" style={{ color: C }}>See all reviews</div>
            </div>
          </div>
          {addOnMode ? AddOnBar() : NicePickBar()}
        </div>
      );
    }

    if (screen === "summary") {
      const max = budget?.max;
      const hasBudget = max && max !== Infinity;
      const overBudget = hasBudget && cartTotal > max;
      const withinBudget = hasBudget && cartTotal > 0 && !overBudget;
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              {navHistory.length > 0 && (
                <button onClick={goBack} className="text-gray-400"><ChevronLeft size={24} /></button>
              )}
              <div>
                <div className="text-xl font-black text-gray-900">Your Event at a Glance</div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {eventEmoji} {event.type} · {event.date}, {yearFor(event.date)}{event.startTime ? ` · ${timeRange(event)}` : ""} · {event.guests} guests · {event.area}
                </div>
              </div>
              <div className="ml-auto flex items-center gap-1 shrink-0">
                {PlanningBell({ variant: "dark" })}
                {PlanningHome({ variant: "dark" })}
              </div>
            </div>
          </div>
          {ProgressBar({ note: progress === 99 ? "Almost there — finish checkout to hit 100%! 🎉" : pickedCount > 0 ? `${pickedCount} of ${activeCats.length} categories covered — add the rest below or book what you have` : null })}
          <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3 pb-4">
            {withinBudget && (
              <div className="rounded-xl px-4 py-2.5 text-sm font-bold text-center" style={{ background: "#E4FBF1", color: "#009159" }}>
                ✓ {money(cartTotal)} — well under your budget. You planned it smart!
              </div>
            )}
            {overBudget && (
              <div className="rounded-xl px-4 py-2.5 text-sm font-bold text-center" style={{ background: CS, color: CD }}>
                🎉 {money(cartTotal)} — you found vendors worth the investment!
              </div>
            )}
            {activeCats.map((cat) => {
              const items = catItems(cat);
              const byVendor = {};
              items.forEach((it) => {
                (byVendor[it.vendor.id] = byVendor[it.vendor.id] || { vendor: it.vendor, lines: [] }).lines.push(it);
              });
              return (
                <div key={cat} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-black uppercase tracking-wider text-gray-400">{cat}</div>
                    {items.length > 0 ? (
                      <button onClick={() => goBrowse(cat, "summary")} className="text-xs underline" style={{ color: C }}>edit</button>
                    ) : (
                      <button onClick={() => removeCategory(cat)}
                        className="w-7 h-7 rounded-full bg-red-50 border border-red-100 flex items-center justify-center active:scale-90 transition"
                        title={`Remove ${cat}`}>
                        <X size={14} className="text-red-500" />
                      </button>
                    )}
                  </div>
                  {items.length > 0 ? (
                    <div className="mt-1 space-y-3">
                      {Object.values(byVendor).map(({ vendor, lines }) => (
                        <div key={vendor.id}>
                          <div className="font-bold text-gray-900">{vendor.e} {vendor.name}</div>
                          {lines.map((it) => (
                            <div key={it.pkg.n} className="flex items-center justify-between text-sm mt-0.5">
                              <span className="text-gray-500">{it.pkg.n}{it.qty > 1 ? ` ×${it.qty}` : ""}</span>
                              <span className="font-bold text-gray-900">{money(it.pkg.p * it.qty)}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between mt-1">
                      <div className="text-sm text-gray-400 italic">Not picked yet</div>
                      <button onClick={() => goBrowse(cat, "summary")}
                        className="text-xs font-bold underline" style={{ color: C }}>browse {cat.toLowerCase()} →</button>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>{money(cartTotal)}</span></div>
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>EZ service fee · 3%</span>
                <span>{money(hostFee)}</span>
              </div>
              <div className="flex justify-between font-black text-gray-900 text-lg mt-2 pt-2 border-t border-gray-100">
                <span>Total</span><span>{money(grandTotal)}</span>
              </div>
              {perPersonCost && (
                <div className="flex justify-between text-xs font-bold mt-1.5 pt-1.5 border-t border-gray-50" style={{ color: C }}>
                  <span>That's</span>
                  <span>{money(perPersonCost)} {perPersonLabel}</span>
                </div>
              )}
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2">Name your event</div>
              <input value={eventName} onChange={(e) => setEventName(e.target.value)}
                placeholder={autoName}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-800 placeholder-gray-400 outline-none text-sm font-medium" />
            </div>
          </div>
          <div className="px-5 pb-10 pt-2 space-y-2.5 bg-gray-50">
            <div className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-[11px] text-gray-500 leading-relaxed">
              <span className="font-bold text-gray-600">Cancellation policy:</span> {CANCELLATION_POLICY_COPY}
            </div>
            <button onClick={() => startCheckout("payment")} disabled={cartTotal === 0}
              className="w-full py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition disabled:opacity-40"
              style={{ background: C, color: CT }}>
              Book & Pay · {money(grandTotal)}
            </button>
            <button onClick={() => startCheckout("plan")} disabled={cartTotal === 0}
              className="w-full py-3.5 rounded-2xl font-bold border-2 active:scale-95 transition disabled:opacity-40"
              style={{ borderColor: C, color: C, background: "white" }}>
              Set Up Payment Plan
            </button>
            <div className="text-[10px] text-gray-400 text-center px-6">
              50% deposit due today · Full balance due 14 days before your event
            </div>
          </div>

          {/* skipped-category warning modal */}
          {showCheckoutWarning && (
            <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setShowCheckoutWarning(false)}>
              <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10" onClick={(e) => e.stopPropagation()}
                style={{ animation: "ezSlideUp 0.3s ease-out" }}>
                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
                <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-3">
                  <AlertTriangle size={22} className="text-amber-500" />
                </div>
                <div className="text-xl font-black text-gray-900 text-center">Hold on — you skipped {unpickedCats.length === 1 ? "a category" : "some categories"}</div>
                <div className="text-sm text-gray-500 text-center mt-2">
                  You haven't picked {unpickedCats.length === 1 ? "a vendor" : "vendors"} for:
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-3 mb-5">
                  {unpickedCats.map((cat) => (
                    <span key={cat} className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: CS, color: CD }}>{cat}</span>
                  ))}
                </div>
                <button onClick={keepShopping}
                  className="w-full py-4 rounded-2xl font-bold text-base shadow-md active:scale-95 transition"
                  style={{ background: C, color: CT }}>
                  Keep Shopping →
                </button>
                <button onClick={continueWithoutUnpicked}
                  className="w-full py-3.5 rounded-2xl font-bold mt-2.5 border-2 border-gray-200 text-gray-500 active:scale-95 transition">
                  Continue Without {unpickedCats.length === 1 ? unpickedCats[0] : "Them"}
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    // ---------- "Book & Pay" payment screen ----------
    if (screen === "payment") {
      const deposit = grandTotal * DEPOSIT_RATE;
      if (venueAddr && !eventAddress) setEventAddress(venueAddr); // render-phase sync; converges in one pass
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100 flex items-center gap-2">
            <button onClick={goBack} className="text-gray-400"><ChevronLeft size={24} /></button>
            <div>
              <div className="text-xl font-black text-gray-900">How would you like to pay?</div>
              <div className="text-xs text-gray-400 mt-0.5">{eventEmoji} {eventName || autoName}{event.startTime ? ` · ${timeRange(event)}` : ""}</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 pb-6">
            {/* deposit vs pay-in-full */}
            <div className="space-y-2.5">
              <button onClick={() => setPayFull(false)}
                className="w-full rounded-2xl border-2 p-4 text-left transition active:scale-[0.98]"
                style={{ borderColor: !payFull ? C : "#f3f4f6", background: !payFull ? CS : "white" }}>
                <div className="flex items-center justify-between gap-3">
                  <div className="font-black text-gray-900">Pay 50% Deposit Today</div>
                  {RadioDot({ on: !payFull })}
                </div>
                <div className="text-sm font-bold mt-1.5" style={{ color: C }}>Due today · {money(deposit)}</div>
                <div className="text-xs text-gray-400 mt-0.5">Remaining {money(grandTotal - deposit)} due 14 days before event</div>
              </button>
              <button onClick={() => setPayFull(true)}
                className="w-full rounded-2xl border-2 p-4 text-left transition active:scale-[0.98]"
                style={{ borderColor: payFull ? C : "#f3f4f6", background: payFull ? CS : "white" }}>
                <div className="flex items-center justify-between gap-3">
                  <div className="font-black text-gray-900">Pay in Full Now</div>
                  {RadioDot({ on: payFull })}
                </div>
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1" style={{ background: "#DCFCE7", color: "#15803D" }}>
                  ✓ Recommended · Unlocks vendor additions
                </span>
                <div className="text-sm font-bold mt-1.5" style={{ color: C }}>Total due today · {money(grandTotal)}</div>
                <div className="text-xs text-gray-400 mt-0.5">Nothing else to pay — you're fully covered</div>
              </button>
            </div>
            {AddressCard()}
            {CardSelector()}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 font-semibold">
              <Lock size={12} /> Payments secured by EZ Pay
            </div>
          </div>
          <div className="px-5 pb-10 pt-2 bg-gray-50" onClick={() => { if (addressRequired) setAddrTouched(true); }}>
            <div className="rounded-xl bg-gray-100 px-4 py-2.5 mb-2.5 text-[11px] text-gray-500 font-semibold text-center">
              {DEMO_PAYMENT_NOTICE}
            </div>
            <button onClick={() => pay(null, payFull)} disabled={addressRequired}
              className="w-full py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition disabled:opacity-50"
              style={{ background: C, color: CT }}>
              {payFull ? `Confirm & Pay in Full · ${money(grandTotal)} →` : `Confirm & Pay Deposit · ${money(deposit)} →`}
            </button>
          </div>
        </div>
      );
    }

    // ---------- "Payment Plan" screen ----------
    if (screen === "plan") {
      const monthlyFor = (p) => (grandTotal * (1 + p.rate)) / p.months; // single formula source — cards + confirm label
      if (venueAddr && !eventAddress) setEventAddress(venueAddr); // render-phase sync; converges in one pass
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100 flex items-center gap-2">
            <button onClick={goBack} className="text-gray-400"><ChevronLeft size={24} /></button>
            <div>
              <div className="text-xl font-black text-gray-900">Choose your payment plan</div>
              <div className="text-xs text-gray-400 mt-0.5">Event total: {money(grandTotal)} · split it your way</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 pb-6">
            <div className="space-y-2.5">
              {PLANS.map((p) => {
                const total = grandTotal * (1 + p.rate);
                const monthly = monthlyFor(p);
                const interest = total - grandTotal;
                const on = selectedPlan === p.months;
                return (
                  <button key={p.months} onClick={() => setSelectedPlan(p.months)}
                    className="w-full rounded-2xl border-2 p-4 text-left transition active:scale-[0.98]"
                    style={{ borderColor: on ? C : "#f3f4f6", background: on ? CS : "white" }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-black text-gray-900 text-lg">{money(monthly)}<span className="text-sm font-bold text-gray-400">/mo</span></span>
                        <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: on ? "white" : CS, color: CD }}>
                          {p.months} months
                        </span>
                      </div>
                      {RadioDot({ on })}
                    </div>
                    <div className="text-xs text-gray-400 mt-1.5">
                      Total {money(total)} · includes {money(interest)} interest ({Math.round(p.rate * 100)}% APR est.)
                    </div>
                  </button>
                );
              })}
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2.5">Payment method</div>
              {AddressCard()}
              {CardSelector()}
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 font-semibold">
              <Lock size={12} /> Payments secured by EZ Pay
            </div>
            <div className="text-[10px] text-gray-400 text-center px-6 space-y-1.5">
              <div className="font-bold text-gray-500">⚠️ Important: if your event is cancelled, your plan balance is still owed to EZ's lending partner — cancelling your event does not cancel your loan.</div>
              <div>Rates shown are demo estimates. Final terms are set by EZ's lending partners and subject to approval.</div>
            </div>
          </div>
          <div className="px-5 pb-10 pt-2 bg-gray-50" onClick={() => { if (addressRequired) setAddrTouched(true); }}>
            <div className="rounded-xl bg-gray-100 px-4 py-2.5 mb-2.5 text-[11px] text-gray-500 font-semibold text-center">
              {DEMO_PAYMENT_NOTICE}
            </div>
            <button onClick={() => pay(selectedPlan, false)} disabled={!selectedPlan || addressRequired}
              className="w-full py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition disabled:opacity-40"
              style={{ background: C, color: CT }}>
              {selectedPlan
                ? `Confirm Plan & Pay ${money(monthlyFor(PLANS.find((p) => p.months === selectedPlan)))}/mo →`
                : "Select a plan to continue"}
            </button>
          </div>
        </div>
      );
    }

    // ---------- add-on multi-item checkout (full price, no deposit, no payment plan) ----------
    if (screen === "addOnCheckout") {
      const addOnGrand = grandOf(addOnCartTotal);
      const ev = bookedEvents[addOnFolderIdx];
      if (!ev) { setScreen("folder"); return null; }
      if (addOnCart.length === 0) { setScreen("browse"); return null; } // emptied — back to browsing
      const byCat = {};
      addOnCart.forEach((x) => { (byCat[x.cat] = byCat[x.cat] || []).push(x); });
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100 flex items-center gap-2">
            <button onClick={() => setScreen("browse")} className="text-gray-400"><ChevronLeft size={24} /></button>
            <div>
              <div className="text-xl font-black text-gray-900">Confirm Add-Ons</div>
              <div className="text-xs text-gray-400 mt-0.5">Adding to {ev.name}</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 pb-6">
            {Object.entries(byCat).map(([cat, items]) => (
              <div key={cat} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2.5">{cat}</div>
                <div className="space-y-3">
                  {items.map((x) => (
                    <div key={x.vendor.id + x.pkg.n} className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-gray-900 truncate">{x.vendor.e} {x.vendor.name}</div>
                        <div className="text-xs text-gray-400">{x.pkg.n}</div>
                      </div>
                      <div className="text-sm font-bold text-right shrink-0" style={{ color: C }}>
                        {x.qty > 1 ? `${x.qty} × ${money(x.pkg.p)} = ` : ""}{money(x.pkg.p * x.qty)}
                      </div>
                      <button onClick={() => removeFromAddOnCart(x.vendor, x.pkg)}
                        className="w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 active:scale-90 transition"
                        style={{ borderColor: C, color: C }}
                        title={x.qty > 1 ? "Reduce quantity" : "Remove"}>
                        <Minus size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>{money(addOnCartTotal)}</span></div>
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>EZ service fee · 3%</span>
                <span>{money(addOnGrand - addOnCartTotal)}</span>
              </div>
              <div className="flex justify-between font-black text-gray-900 text-lg mt-2 pt-2 border-t border-gray-100">
                <span>Total</span><span style={{ color: C }}>{money(addOnGrand)}</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">Paid in full · no deposit required</div>
            </div>
            {CardSelector()}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 font-semibold">
              <Lock size={12} /> Payments secured by EZ Pay
            </div>
          </div>
          <div className="px-5 pb-10 pt-2 bg-gray-50">
            <button onClick={confirmAddOn}
              className="w-full py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition"
              style={{ background: C, color: CT }}>
              Pay {money(addOnGrand)} Now →
            </button>
          </div>
        </div>
      );
    }

    // ---------- pay remaining balance (unlocks vendor additions) ----------
    if (screen === "payBalance") {
      const ev = bookedEvents[addOnFolderIdx];
      if (!ev) { setScreen("hub"); return null; }
      if (ev.plan) { setScreen("hub"); return null; } // plan users pay through the lending partner — Pay Balance is deposit/full-pay only
      const remaining = grandOf(ev.total) * DEPOSIT_RATE - ezApplied;
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100 flex items-center gap-2">
            <button onClick={() => { setEzApplied(0); setScreen("hub"); }} className="text-gray-400"><ChevronLeft size={24} /></button>
            <div>
              <div className="text-xl font-black text-gray-900">Pay Remaining Balance</div>
              <div className="text-xs text-gray-400 mt-0.5">{ev.emoji} {ev.name}</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 pb-6">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex justify-between text-sm text-gray-500"><span>Event total</span><span>{money(ev.total)}</span></div>
              <div className="flex justify-between font-black text-gray-900 text-lg mt-2 pt-2 border-t border-gray-100">
                <span>Balance due</span><span style={{ color: C }}>{money(remaining)}</span>
              </div>
              <div className="text-[10px] text-gray-400 mt-1.5">Paying in full unlocks "Add to the Party" for this event</div>
            </div>
            {/* Apply EZ Cash toward the balance — card payment remains below as the default path */}
            {ezBalance > 0 && ezApplied === 0 && (
              <div className="rounded-2xl p-4 border-2 flex items-center gap-3" style={{ background: CS, borderColor: C }}>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-sm" style={{ color: C }}>💰 Apply EZ Cash</div>
                  <div className="text-xs text-gray-500 mt-0.5">You have {money(ezBalance)} available</div>
                </div>
                {ezBalance >= remaining ? (
                  <button onClick={() => {
                    setBookedEvents((evts) => evts.map((e, i) => (i === addOnFolderIdx ? { ...e, paidInFull: true } : e)));
                    setEzBalance((b) => b - remaining);
                    ok("✓ Balance paid from EZ Cash! Vendor additions unlocked.");
                    setEzApplied(0);
                    setScreen("hub");
                  }}
                    className="px-4 py-2.5 rounded-xl font-bold text-xs shrink-0 active:scale-95 transition shadow-sm"
                    style={{ background: C, color: CT }}>
                    Pay in full →
                  </button>
                ) : (
                  <button onClick={() => {
                    const amt = ezBalance;
                    setEzApplied((prev) => prev + amt); // display-only until confirm — balance debits in payBalanceNow
                    ok(`✓ ${money(amt)} applied — ${money(remaining - amt)} still due`);
                  }}
                    className="px-4 py-2.5 rounded-xl font-bold text-xs shrink-0 active:scale-95 transition shadow-sm"
                    style={{ background: C, color: CT }}>
                    Apply {money(ezBalance)} →
                  </button>
                )}
              </div>
            )}
            {CardSelector()}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 font-semibold">
              <Lock size={12} /> Payments secured by EZ Pay
            </div>
          </div>
          <div className="px-5 pb-10 pt-2 bg-gray-50">
            <button onClick={payBalanceNow}
              className="w-full py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition"
              style={{ background: C, color: CT }}>
              {ezApplied > 0 ? `Pay Remaining ${money(remaining)} Now →` : "Pay Full Balance Now →"}
            </button>
          </div>
        </div>
      );
    }

    if (screen === "paid") {
      const ev = bookedEvents[folderIdx];
      return (
        <div className="min-h-screen flex flex-col px-7 pt-16 pb-10" style={{ background: C, color: CT }}>
          <div className="text-center">
            <div className="text-6xl mb-3">🎉</div>
            <div className="text-3xl font-black">You're booked!</div>
            <div className="mt-2 opacity-90 text-sm">{ev?.name} is officially planned. That was EZ, right?</div>
          </div>
          <div className="mt-6 mb-2">
            <div className="h-3 rounded-full bg-white/30 overflow-hidden">
              <div className="h-full rounded-full bg-white transition-all duration-1000" style={{ width: "100%" }} />
            </div>
            <div className="text-center font-black mt-2 text-sm">100% — Party Planned ✓</div>
          </div>
          <div className="mt-4 rounded-2xl bg-white/95 p-5 text-gray-900 flex-1 overflow-y-auto">
            <div className="text-xs font-black uppercase tracking-wider text-gray-400 mb-3">Booking Recap</div>
            <div className="text-sm font-semibold text-gray-500 mb-3">
              {ev?.emoji} {ev?.date}, {yearFor(ev?.date)}{ev?.startTime ? ` · ${timeRange(ev)}` : ""} · {ev?.guests} guests · {ev?.area}
            </div>
            <div className="space-y-3">
              {Object.entries(ev?.vendors || {}).map(([cat, items]) => (
                <div key={cat}>
                  <div className="text-[10px] font-black uppercase tracking-wider text-gray-400">{cat}</div>
                  {items.map((it) => (
                    <div key={it.vendor.id + it.pkg.n} className="flex items-center justify-between text-sm mt-0.5">
                      <div>
                        <span className="font-bold">{it.vendor.name}</span>
                        <span className="text-xs text-gray-400"> · {it.pkg.n}{it.qty > 1 ? ` ×${it.qty}` : ""}</span>
                      </div>
                      <div className="font-bold">{money(it.pkg.p * it.qty)}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex justify-between font-black text-base mt-4 pt-3 border-t border-gray-100">
              <span>Total paid</span><span>{money(grandOf(ev?.total || 0))}</span>
            </div>
            {ev?.plan ? (
              <div className="text-[10px] text-gray-400 mt-2">
                Payment plan: {money(ev.plan.monthly)}/mo × {ev.plan.months} months · total {money(ev.plan.totalWithInterest)} with interest
              </div>
            ) : (
              <div className="text-[10px] text-gray-400 mt-2">
                {ev?.paidInFull ? "Paid in full today — nothing else due ✓" : "50% deposit charged today · balance due 14 days before your event"}
              </div>
            )}
          </div>
          <div className="mt-5 space-y-2.5">
            <button onClick={() => setShowInvite(true)}
              className="w-full py-4 rounded-2xl font-bold text-lg border-2 border-white/70 active:scale-95 transition flex items-center justify-center gap-2"
              style={{ color: CT }}>
              <UserPlus size={20} /> Invite your guests now
            </button>
            {NextBtn({ label: "Open My Event Folder →", onClick: () => openFolder(folderIdx) })}
            <button onClick={() => { openFolder(folderIdx); setTimeout(() => setScreen("receipt"), 50); }}
              className="w-full text-center text-sm font-bold opacity-80 active:scale-95 transition mt-3"
              style={{ color: CT }}>
              🧾 View full receipt
            </button>
          </div>
        </div>
      );
    }

    // ---------- Contributors screen (full screen, overlays the folder) ----------
    if (showContributors) {
      const ev = bookedEvents[folderIdx];
      if (!ev) { setShowContributors(false); return null; }
      const list = [...(ev.contributors || [])].sort((a, b) => (a.status === "paid" ? 0 : 1) - (b.status === "paid" ? 0 : 1));
      const req = list.reduce((sum, c) => sum + c.requestedAmount, 0);
      const rec = list.reduce((sum, c) => sum + (c.paidAmount || 0), 0);
      const pct = req > 0 ? Math.round((rec / req) * 100) : 0;
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <button onClick={() => setShowContributors(false)} className="text-gray-400"><ChevronLeft size={24} /></button>
              <div className="text-xl font-black text-gray-900">Contributors · {ev.name}</div>
            </div>
            <div className="text-xs text-gray-400 mt-1 ml-8">
              {list.length} contributor{list.length === 1 ? "" : "s"} · <span className="font-bold" style={{ color: rec > 0 ? "#15803D" : "#9CA3AF" }}>{money(rec)}</span> of {money(req)} received
            </div>
            <div className="mt-3 ml-8 h-2.5 rounded-full bg-gray-100 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: C }} />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-2.5 pb-10">
            {list.map((c) => (
              <div key={c.requestedAt + c.name} onClick={() => setShowContributorDetail(c)} role="button" tabIndex={0}
                className="bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-gray-100 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0" style={{ background: c.color }}>
                  {c.name.split(" ").map((w) => w[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 text-sm truncate">{c.name}</div>
                  {c.status === "paid" ? (
                    <div className="text-xs font-bold" style={{ color: "#15803D" }}>{money(c.paidAmount)} received</div>
                  ) : (
                    <div className="text-xs font-semibold text-gray-400">{money(c.requestedAmount)} requested</div>
                  )}
                </div>
                {c.status === "paid" ? (
                  <>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0" style={{ background: "#DCFCE7", color: "#15803D" }}>✓ Paid</span>
                    <button onClick={(e) => { e.stopPropagation(); requestRefund(c); }}
                      className="text-xs font-bold text-red-500 shrink-0 active:scale-95 transition">
                      Refund →
                    </button>
                  </>
                ) : (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 bg-gray-100 text-gray-500">Pending</span>
                )}
              </div>
            ))}
            {list.length === 0 && (
              <div className="text-center text-gray-400 text-sm py-10">No contributors yet — tap the $ icon on any guest to send a request.</div>
            )}
          </div>
        </div>
      );
    }

    if (screen === "receipt") {
      const ev = bookedEvents[folderIdx];
      if (!ev) { setScreen("hub"); return null; }
      const isKidsReceipt = ev.type === "Kids Birthday Party";
      const perPersonReceipt = ev.total > 0 && ev.guests > 0 ? Math.round(ev.total / ev.guests) : null;
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100 flex items-center gap-2">
            <button onClick={() => setScreen("folder")} className="text-gray-400"><ChevronLeft size={24} /></button>
            <div>
              <div className="text-xl font-black text-gray-900">Receipt</div>
              <div className="text-xs text-gray-400 mt-0.5">{ev.emoji} {ev.name}</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 pb-10">
            {/* Event summary */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-3">Event Details</div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Event</span><span className="font-bold text-gray-900">{ev.emoji} {ev.name}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Date</span><span className="font-bold text-gray-900">{ev.date}, {yearFor(ev.date)}{ev.startTime ? ` · ${ev.startTime.label}` : ""}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Location</span><span className="font-bold text-gray-900 text-right max-w-[60%]">{ev.eventAddress || ev.area}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">{isKidsReceipt ? "Kids" : "Guests"}</span><span className="font-bold text-gray-900">{ev.guests}</span></div>
              </div>
            </div>
            {/* Itemized vendors */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-3">What You Booked</div>
              <div className="space-y-4">
                {Object.entries(ev.vendors || {}).map(([cat, items]) => (
                  <div key={cat}>
                    <div className="text-[10px] font-black uppercase tracking-wider text-gray-300 mb-1.5">{cat}</div>
                    {items.map((it) => (
                      <div key={it.vendor.id + it.pkg.n} className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-gray-900 text-sm">{it.vendor.e} {it.vendor.name}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{it.pkg.n}{it.qty > 1 ? ` × ${it.qty}` : ""}</div>
                        </div>
                        <div className="font-bold text-gray-900 text-sm shrink-0">{money(it.pkg.p * it.qty)}</div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            {/* Payment summary */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-3">Payment Summary</div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>{money(ev.total)}</span></div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>EZ service fee · 3%</span>
                  <span>{money(grandOf(ev.total) - ev.total)}</span>
                </div>
                <div className="flex justify-between font-black text-gray-900 text-lg pt-2 mt-1 border-t border-gray-100"><span>Total</span><span>{money(grandOf(ev.total))}</span></div>
                {perPersonReceipt && (
                  <div className="flex justify-between text-xs font-bold pt-1" style={{ color: C }}>
                    <span>That's</span>
                    <span>{money(perPersonReceipt)} {isKidsReceipt ? "per child" : "per guest"}</span>
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
                  {ev.paidInFull ? (
                    <div className="flex justify-between text-sm font-bold" style={{ color: "#15803D" }}>
                      <span>✅ Paid in full</span><span>{money(grandOf(ev.total))}</span>
                    </div>
                  ) : ev.plan ? (
                    <>
                      <div className="flex justify-between text-sm font-bold text-gray-700">
                        <span>Payment plan</span><span>{money(ev.plan.monthly)}/mo × {ev.plan.months}mo</span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Total with interest</span><span>{money(ev.plan.totalWithInterest)}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1">Rates set by EZ's lending partners · subject to approval</div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between text-sm font-bold" style={{ color: C }}>
                        <span>Deposit paid today</span><span>{money(grandOf(ev.total) * DEPOSIT_RATE)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Balance due</span><span>{money(grandOf(ev.total) * DEPOSIT_RATE)}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Balance due 14 days before your event</div>
                    </>
                  )}
                </div>
              </div>
            </div>
            {/* Payment method */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2">Payment Method</div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-8 rounded-md flex items-center justify-center text-white text-[10px] font-black"
                  style={{ background: "linear-gradient(135deg, #1A1F71, #3B4CC0)" }}>VISA</div>
                <div>
                  <div className="font-bold text-gray-900 text-sm">Visa •••• 4242</div>
                  <div className="text-xs text-gray-400">Expires 08/28</div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 font-semibold mt-3">
                <Lock size={12} /> Secured by EZ Pay
              </div>
            </div>
            <div className="text-center text-[11px] text-gray-400 pb-4">
              Questions about your booking? Contact support via the Messages tab in your event folder.
            </div>
          </div>
        </div>
      );
    }

    if (screen === "folder") {
      const ev = bookedEvents[folderIdx];
      if (!ev) { setScreen("hub"); return null; }
      const vendorList = flatVendors(ev);
      const days = daysUntil(ev.date);
      const gd = ev.guestData;
      const responded = gd ? gd.going + gd.maybe + gd.declined : 0;
      const statuses = [
        { s: "✓", t: "Confirmed", note: "Setup begins at 1:00 PM" },
        { s: "⏳", t: "Awaiting headcount", note: "Final guest count needed 1 week before" },
        { s: "✓", t: "Design approved", note: "Your order is in production" },
        { s: "✓", t: "Confirmed", note: "Song request list open" },
      ];
      const lastMsgs = ["See you on the big day!", "Can you confirm final headcount?", "Sneak peek coming Friday 👀", "Any must-play songs?"];
      const STATUS_STYLE = {
        going:    { label: "Going",     bg: "#DCFCE7", fg: "#15803D", icon: "✓" },
        maybe:    { label: "Maybe",     bg: "#FEF3C7", fg: "#B45309", icon: "?" },
        declined: { label: "Declined",  bg: "#FEE2E2", fg: "#B91C1C", icon: "✕" },
        pending:  { label: "Pending",   bg: "#F3F4F6", fg: "#6B7280", icon: "·" },
      };
      const glist = ev.guestList || gd?.named || [];
      const blastsLeft = MAX_BLASTS - (ev.hostBlasts?.length || 0);
      const contribRank = (g) => {
        const c = ev.contributors?.find((x) => x.guestIdx === g.idx);
        return !c ? 2 : c.status === "paid" ? 0 : 1; // paid pin first, then pending, then everyone
      };
      const filteredGuests = glist.map((g, i) => ({ ...g, idx: i }))
        .filter((g) => g.name.toLowerCase().includes(guestSearch.toLowerCase()))
        .sort((a, b) => contribRank(a) - contribRank(b));
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <div className="bg-white px-5 pt-12 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <button onClick={() => setScreen("hub")} className="text-gray-400"><ChevronLeft size={24} /></button>
              <div>
                <div className="text-lg font-black text-gray-900">{ev.emoji} {ev.name}</div>
                <div className="text-xs text-gray-400">📅 {ev.date}, {yearFor(ev.date)}{ev.startTime ? ` · ${timeRange(ev)}` : ""} · {ev.area}</div>
                {ev.eventAddress && (
                  <div className="text-xs text-gray-400 truncate mt-0.5">📍 {ev.eventAddress}</div>
                )}
                {ev.coHost && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xs font-semibold text-gray-500">🤝 Co-planned with {ev.coHost.name}</span>
                    {CoHostBadge({ permission: ev.coHost.permission })}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 pb-24">
            {folderTab === "main" && (
              <>
                <div className="rounded-3xl p-7 text-center" style={{ background: C, color: CT }}>
                  <div className="text-5xl font-black">{days} DAYS</div>
                  <div className="mt-1 font-semibold opacity-90">until your party! ⏳</div>
                  <div className="mt-2 text-xs opacity-80">Check in here to confirm details with your vendors.</div>
                </div>

                {/* Add to the Party — folder entry point */}
                {AddToPartySection({ idx: folderIdx, ev, days, wrapCls: "mt-4", btnCls: "py-3.5", stop: false })}

                {/* Big Invite Guests CTA — the growth engine */}
                <button onClick={() => setShowInvite(true)}
                  className="w-full mt-4 rounded-3xl p-7 text-left shadow-lg active:scale-[0.98] transition relative overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${CD}, ${C})`, color: CT }}>
                  <div className="absolute -right-4 -top-4 text-8xl opacity-20">🎉</div>
                  <div className="flex items-center gap-2 font-black text-2xl">
                    <UserPlus size={26} /> Invite Your Guests
                  </div>
                  <div className="text-sm opacity-90 mt-1.5 font-medium">Send invites · Track RSVPs · All in one place</div>
                  {gd && (
                    <div className="mt-4 inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-xs font-bold">
                      {gd.going} going · {gd.pending} awaiting reply
                    </div>
                  )}
                  <div className="mt-3 text-xs font-bold opacity-90">Tap to send invites →</div>
                </button>

                <div className="mt-5 font-black text-gray-900">OUTSTANDING TASKS</div>
                <div className="mt-2 space-y-2.5">
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <div className="font-bold text-gray-900">☐ Finalize guest list</div>
                    <div className="text-xs text-gray-400 mt-0.5">Due 1 week before · App policy for all vendors</div>
                  </div>
                  <button onClick={() => setScreen("receipt")}
                    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 w-full text-left active:scale-[0.98] transition flex items-center justify-between">
                    <div>
                      <div className="font-bold text-gray-900">🧾 View Receipt</div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {money(ev.total)} · {ev.guests} {ev.type === "Kids Birthday Party" ? "kids" : "guests"}
                        {ev.guests > 0 ? ` · ${money(Math.round(ev.total / ev.guests))} ${ev.type === "Kids Birthday Party" ? "per child" : "per guest"}` : ""}
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-300" />
                  </button>
                  {ev.paidInFull ? (
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                      <div className="font-bold" style={{ color: "#15803D" }}>✅ Paid in full</div>
                      <div className="text-xs text-gray-400 mt-0.5">No balance remaining — you're all set</div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                      <div className="font-bold text-gray-900">☐ Pay remaining balance</div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {ev.plan ? `Payment plan active: ${money(ev.plan.monthly)}/mo × ${ev.plan.months}mo` : "Full invoice due 14 days before event"}
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-5 font-black text-gray-900">VENDOR STATUS</div>
                <div className="mt-2 space-y-2">
                  {vendorList.slice(0, 2).map(({ cat, vendor }, i) => (
                    <div key={vendor.id} className="bg-white rounded-xl px-4 py-3 text-sm shadow-sm border border-gray-100 flex items-center gap-2">
                      <span>{statuses[i % 4].s}</span>
                      <span className="font-semibold text-gray-800 truncate">{vendor.name}</span>
                      <span className="text-gray-400 ml-auto text-xs whitespace-nowrap">{statuses[i % 4].t}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 shrink-0 whitespace-nowrap">🚗 ~{driveTimes[vendor.id]} min</span>
                    </div>
                  ))}
                  <button onClick={() => setFolderTab("status")} className="text-sm font-semibold" style={{ color: C }}>See all status updates →</button>
                </div>
              </>
            )}

            {folderTab === "status" && (
              <div className="space-y-3">
                {ev.vendorBlasts?.length > 0 && (
                  <div className="rounded-xl px-4 py-2.5 text-xs font-bold flex items-center gap-2" style={{ background: "#FEF3C7", color: "#B45309" }}>
                    📍 Venue update sent to all vendors · {fmtStamp(ev.vendorBlasts[ev.vendorBlasts.length - 1].timestamp)}
                  </div>
                )}
                {vendorList.map(({ cat, vendor }, i) => (
                  <div key={vendor.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-gray-900">{vendor.name}</div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: CS, color: CD }}>
                        {statuses[i % 4].s} {statuses[i % 4].t}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                      <span>{cat}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">🚗 ~{driveTimes[vendor.id]} min</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-2">"{statuses[i % 4].note}"</div>
                  </div>
                ))}
              </div>
            )}

            {folderTab === "messages" && (
              <div className="space-y-3">
                <button className="w-full rounded-2xl py-3.5 font-bold flex items-center justify-center gap-2 active:scale-95 transition"
                  style={{ background: C, color: CT }}>
                  <Megaphone size={18} /> Message all vendors
                </button>
                <div className="text-[11px] text-gray-400 text-center -mt-1">Sends to each vendor's individual thread</div>
                {vendorList.map(({ cat, vendor }, i) => (
                  <button key={vendor.id} className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left flex items-center gap-3 active:scale-[0.98] transition">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center text-xl shrink-0"
                      style={{ background: `linear-gradient(135deg, ${vendor.g[0]}, ${vendor.g[1]})` }}>
                      {vendor.e}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-gray-900 truncate">{vendor.name}</div>
                      <div className="text-sm text-gray-500 truncate">"{lastMsgs[i % 4]}"</div>
                    </div>
                    {i < 2 && <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: C }} />}
                  </button>
                ))}
              </div>
            )}

            {/* Guests tab — RSVP tracking scaled to real guest count */}
            {folderTab === "guests" && gd && (
              <div className="space-y-4">
                <div className="text-[10px] text-gray-400 italic">Guest names and RSVP statuses shown are simulated sample data.</div>
                {/* RSVP counter card */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-3xl font-black text-gray-900">{responded} <span className="text-base font-bold text-gray-400">of {gd.invited}</span></div>
                      <div className="text-xs font-semibold text-gray-400 mt-0.5">guests responded</div>
                    </div>
                    <button onClick={() => setShowInvite(true)}
                      className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2.5 rounded-full active:scale-95 transition"
                      style={{ background: C, color: CT }}>
                      <UserPlus size={14} /> Invite More
                    </button>
                  </div>
                  <div className="mt-3 h-2.5 rounded-full bg-gray-100 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.round((responded / Math.max(1, gd.invited)) * 100)}%`, background: C }} />
                  </div>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: "#DCFCE7", color: "#15803D" }}>✓ {gd.going} going</span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: "#FEF3C7", color: "#B45309" }}>? {gd.maybe} maybe</span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: "#FEE2E2", color: "#B91C1C" }}>✕ {gd.declined} declined</span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: "#F3F4F6", color: "#6B7280" }}>{gd.pending} pending</span>
                  </div>
                </div>

                {/* Contributors summary — only once someone's been asked to chip in */}
                {(ev.contributors || []).length > 0 && (() => {
                  const req = ev.contributors.reduce((sum, c) => sum + c.requestedAmount, 0);
                  const rec = ev.contributors.reduce((sum, c) => sum + (c.paidAmount || 0), 0);
                  return (
                    <button onClick={() => setShowContributors(true)}
                      className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 text-left active:scale-[0.98] transition"
                      style={{ borderLeft: `4px solid ${C}` }}>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-black uppercase tracking-wider text-gray-900">Contributors</div>
                        <div className="text-xs text-gray-400 mt-0.5">{ev.contributors.length} guest{ev.contributors.length === 1 ? "" : "s"} chipping in</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-semibold text-gray-400">Requested: {money(req)}</div>
                        <div className="text-xs font-bold mt-0.5" style={{ color: rec > 0 ? "#15803D" : "#9CA3AF" }}>Received: {money(rec)}</div>
                      </div>
                      <ChevronRight size={18} className="text-gray-300 shrink-0" />
                    </button>
                  );
                })()}

                {/* Add Guest */}
                {!showAddGuest ? (
                  <button onClick={() => { setShowAddGuest(true); setNewGuestName(""); }}
                    className="w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition shadow-md"
                    style={{ background: C, color: CT }}>
                    ✎ Add Guest
                  </button>
                ) : (
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100" style={{ animation: "ezSlideUp 0.2s ease-out" }}>
                    <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2">New guest</div>
                    <input value={newGuestName} onChange={(e) => setNewGuestName(e.target.value)}
                      placeholder="Guest name (e.g. Sarah M.)" autoFocus
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-800 placeholder-gray-400 outline-none text-sm font-medium" />
                    <div className="flex gap-2 mt-2.5">
                      <button onClick={addGuest} disabled={!newGuestName.trim()}
                        className="flex-1 py-2.5 rounded-xl font-bold text-sm active:scale-95 transition disabled:opacity-40"
                        style={{ background: C, color: CT }}>
                        Add to List
                      </button>
                      <button onClick={() => { setShowAddGuest(false); setNewGuestName(""); }}
                        className="flex-1 py-2.5 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-500 active:scale-95 transition">
                        Cancel
                      </button>
                    </div>
                    <div className="text-[10px] text-gray-400 mt-2">New guests start as Pending until they RSVP</div>
                  </div>
                )}

                {/* Host Updates — compose + history */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-black text-gray-900">📢 Host Updates</div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                      style={{ background: blastsLeft > 0 ? CS : "#F3F4F6", color: blastsLeft > 0 ? CD : "#9ca3af" }}>
                      {blastsLeft} of {MAX_BLASTS} remaining
                    </span>
                  </div>
                  {blastsLeft > 0 ? (
                    <>
                      <textarea value={blastText} onChange={(e) => setBlastText(e.target.value.slice(0, 500))} rows={4}
                        placeholder="Send an update to your guests (max 500 chars) — weather, parking, dress code, anything"
                        className="w-full mt-3 px-4 py-3 rounded-xl bg-gray-50 text-gray-800 placeholder-gray-400 outline-none text-sm font-medium resize-none" />
                      <div className="text-right text-[10px] font-semibold text-gray-400 mt-1">{blastText.length}/500</div>
                      <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mt-2 mb-2">Send to</div>
                      <div className="space-y-2">
                        {[
                          { k: AUD_ACTIVE, l: "Going + Pending", n: gd.going + gd.pending },
                          { k: AUD_ALL, l: "Everyone (including Declined)", n: gd.invited },
                        ].map(({ k, l, n }) => (
                          <button key={k} onClick={() => setBlastAud(k)}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border-2 text-left transition active:scale-[0.98]"
                            style={{ borderColor: blastAud === k ? C : "#f3f4f6", background: blastAud === k ? CS : "white" }}>
                            <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                              style={{ borderColor: blastAud === k ? C : "#d1d5db" }}>
                              {blastAud === k && <span className="w-2.5 h-2.5 rounded-full" style={{ background: C }} />}
                            </span>
                            <span className="flex-1 text-sm font-bold text-gray-800">{l}</span>
                            <span className="text-xs font-semibold text-gray-400">{n} guests</span>
                          </button>
                        ))}
                      </div>
                      <button onClick={sendBlast} disabled={!blastText.trim()}
                        className="w-full mt-3 py-3.5 rounded-2xl font-bold text-sm shadow-md active:scale-95 transition disabled:opacity-40"
                        style={{ background: C, color: CT }}>
                        <span className="flex items-center justify-center gap-2"><Megaphone size={16} /> Send Update</span>
                      </button>
                    </>
                  ) : (
                    <div className="mt-3 rounded-xl bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-400 text-center">
                      No updates remaining for this event
                    </div>
                  )}

                  {(ev.hostBlasts || []).length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2">Sent updates</div>
                      {ev.hostBlasts.map((b, i) => (
                        <div key={b.timestamp} className={i > 0 ? "mt-3 pt-3 border-t border-gray-100" : ""}>
                          <div className="text-[10px] font-bold text-gray-400">
                            Sent {fmtStamp(b.timestamp)} · Sent to {b.count} guests · {b.audience === AUD_ALL ? "Everyone" : "Going + Pending"}
                          </div>
                          <div className="text-sm text-gray-700 leading-snug mt-1">"{b.message}"</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Search */}
                <div className="flex items-center gap-2 bg-white rounded-2xl px-4 py-3 border border-gray-100">
                  <Search size={16} className="text-gray-400" />
                  <input value={guestSearch} onChange={(e) => setGuestSearch(e.target.value)}
                    placeholder="Search guests…"
                    className="flex-1 outline-none text-sm text-gray-800 placeholder-gray-400 bg-transparent" />
                </div>

                {/* Guest list — editable (rename inline, remove with confirm) */}
                <div className="space-y-2">
                  {filteredGuests.map((g) => {
                    const st = STATUS_STYLE[g.status];
                    const isEditing = editingGuest === g.idx;
                    return (
                      <div key={g.idx} className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0"
                          style={{ background: g.color }}>
                          {g.name.split(" ").map((w) => w[0]).join("")}
                        </div>
                        {isEditing ? (
                          <>
                            <input value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus
                              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-gray-50 text-gray-800 outline-none text-sm font-bold" />
                            <button onClick={() => saveGuestName(g.idx)}
                              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition"
                              style={{ background: C, color: CT }}>
                              <Check size={15} />
                            </button>
                            <button onClick={() => setEditingGuest(null)}
                              className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center shrink-0 active:scale-90 transition">
                              <X size={15} />
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="flex-1 font-bold text-gray-900 text-sm truncate">{g.name}</div>
                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0" style={{ background: st.bg, color: st.fg }}>
                              {st.icon} {st.label}
                            </span>
                            {(() => {
                              const contrib = ev.contributors?.find((c) => c.guestIdx === g.idx);
                              return (
                                <button
                                  onClick={() => {
                                    if (contrib) { setShowContributorDetail(contrib); }
                                    else { setRequestTarget({ guest: g, guestIdx: g.idx }); setShowRequestModal(true); }
                                  }}
                                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition"
                                  style={contrib ? { background: C, color: CT } : { background: "#F3F4F6", color: "#9CA3AF" }}
                                  title={contrib ? `View ${g.name}'s contribution` : `Request money from ${g.name}`}>
                                  <DollarSign size={14} />
                                </button>
                              );
                            })()}
                            <button onClick={() => { setEditingGuest(g.idx); setEditName(g.name); }}
                              className="p-1.5 text-gray-300 active:scale-90 transition shrink-0" title={`Edit ${g.name}`}>
                              <Pencil size={15} />
                            </button>
                            <button onClick={() => setConfirmRemove(g.idx)}
                              className="p-1.5 text-gray-300 active:scale-90 transition shrink-0" title={`Remove ${g.name}`}>
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                  {glist.length === 0 && (
                    <div className="text-center text-gray-400 text-sm py-6">No guests on the list yet — add your first one above ✎</div>
                  )}
                  {glist.length > 0 && filteredGuests.length === 0 && (
                    <div className="text-center text-gray-400 text-sm py-6">No guests match "{guestSearch}"</div>
                  )}
                </div>
                {gd.invited > glist.length && !guestSearch && (
                  <div className="text-center text-xs text-gray-400 font-semibold">
                    …and {gd.invited - glist.length} others invited
                  </div>
                )}
              </div>
            )}
            {/* Co-Host tab — profile + private planning chat */}
            {folderTab === "cohost" && (
              <div className="space-y-4 pb-12">
                {!ev.coHost ? (
                  folderInviteStep === 0 ? (
                    <div className="rounded-3xl p-10 text-center" style={{ background: CS }}>
                      <div className="text-4xl">🤝</div>
                      <div className="text-lg font-black text-gray-900 mt-3">No Co-Host yet</div>
                      <div className="text-xs text-gray-500 mt-1.5 px-4 leading-relaxed">Invite someone to help plan this event</div>
                      <button onClick={() => { setFolderInviteStep(1); setFolderInvitePerm(null); }}
                        className="w-full mt-5 py-3.5 rounded-full font-bold text-sm active:scale-95 transition shadow-md"
                        style={{ background: C, color: CT }}>
                        + Invite a Co-Host
                      </button>
                    </div>
                  ) : folderInviteStep === 1 ? (
                    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                      <div className="text-lg font-black text-gray-900">Choose their access level</div>
                      <div className="text-xs text-gray-400 mt-0.5 mb-4">You can change this anytime</div>
                      <div className="space-y-2.5">
                        <button onClick={() => setFolderInvitePerm("view")}
                          className="w-full rounded-2xl border-2 p-4 text-left transition active:scale-[0.98]"
                          style={{ borderColor: folderInvitePerm === "view" ? C : "#f3f4f6", background: folderInvitePerm === "view" ? CS : "white" }}>
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-black text-gray-900">👀 View Only</div>
                            {RadioDot({ on: folderInvitePerm === "view" })}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">Can see all event details, vendors, and guests</div>
                        </button>
                        <button onClick={() => setFolderInvitePerm("full")}
                          className="w-full rounded-2xl border-2 p-4 text-left transition active:scale-[0.98]"
                          style={{ borderColor: folderInvitePerm === "full" ? C : "#f3f4f6", background: folderInvitePerm === "full" ? CS : "white" }}>
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-black text-gray-900">✏️ Full Access</div>
                            {RadioDot({ on: folderInvitePerm === "full" })}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">Can add vendors, message vendors, and manage guests</div>
                        </button>
                      </div>
                      <button onClick={() => setFolderInviteStep(2)} disabled={!folderInvitePerm}
                        className="w-full mt-4 py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition disabled:opacity-40"
                        style={{ background: C, color: CT }}>
                        Continue →
                      </button>
                      <button onClick={() => setFolderInviteStep(0)} className="w-full mt-2 text-xs font-semibold text-gray-400 active:scale-95 transition">Cancel</button>
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                      <div className="text-lg font-black text-gray-900">Send the invite</div>
                      <div className="mt-1 flex">{CoHostBadge({ permission: folderInvitePerm })}</div>
                      <div className="mt-4 space-y-2.5">
                        <input value={folderInviteName} onChange={(e) => setFolderInviteName(e.target.value)}
                          placeholder="Co-Host's name"
                          className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 text-gray-800 placeholder-gray-400 outline-none text-sm font-medium" />
                        <input value={folderInvitePhone} onChange={(e) => setFolderInvitePhone(e.target.value.replace(/[^0-9() +-]/g, ""))}
                          placeholder="Phone number (optional)" inputMode="tel"
                          className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 text-gray-800 placeholder-gray-400 outline-none text-sm font-medium" />
                      </div>
                      <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-px bg-gray-100" />
                        <span className="text-[10px] font-bold text-gray-300 uppercase">or share a link</span>
                        <div className="flex-1 h-px bg-gray-100" />
                      </div>
                      {ShareGrid({ copyMsg: "Invite link copied! 🔗", iconSize: 17, circleCls: "w-9 h-9", labelCls: "text-[9px]" })}
                      <button onClick={sendFolderCoHostInvite}
                        className="w-full mt-4 py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition"
                        style={{ background: C, color: CT }}>
                        Send Invite →
                      </button>
                      <button onClick={() => setFolderInviteStep(1)} className="w-full mt-2 text-xs font-semibold text-gray-400 active:scale-95 transition">← Back</button>
                    </div>
                  )
                ) : (() => {
                  const av = coHostAvatar(ev.coHost.name);
                  return (
                    <>
                      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-center">
                        <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-black mx-auto shadow-md" style={{ background: av.color }}>{av.initials}</div>
                        <div className="text-xl font-black text-gray-900 mt-3">{ev.coHost.name}</div>
                        <div className="mt-1.5 flex justify-center">{CoHostBadge({ permission: ev.coHost.permission })}</div>
                        {ev.coHostActive ? (
                          <div className="text-xs font-semibold mt-2 flex items-center justify-center gap-1.5" style={{ color: "#16a34a" }}>
                            <span className="w-2 h-2 rounded-full" style={{ background: "#16a34a" }} /> Active now
                          </div>
                        ) : (
                          <div className="text-xs text-gray-400 mt-2">Invite sent · awaiting response</div>
                        )}
                        <div className="text-[10px] text-gray-300 mt-1">Invited {fmtStamp(ev.coHost.invitedAt)}</div>
                        <div className="flex items-center justify-center gap-5 mt-4">
                          <button onClick={() => ok("Permission changes coming soon")} className="text-xs font-bold active:scale-95 transition" style={{ color: C }}>Change permissions</button>
                          <button onClick={() => setConfirmRemoveCoHost(true)} className="text-xs font-bold text-red-500 active:scale-95 transition">Remove Co-Host</button>
                        </div>
                      </div>

                      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                        <div className="text-sm font-black text-gray-900">💬 Planning Chat</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">Only you and your Co-Host can see this</div>
                        <div className="mt-4 space-y-2.5 max-h-72 overflow-y-auto">
                          {(ev.coHostMessages || []).length === 0 && (
                            <div className="text-center text-gray-300 text-sm py-6">No messages yet — say hi!</div>
                          )}
                          {(ev.coHostMessages || []).map((m, i) => (
                            <div key={m.time + i} className={`flex ${m.from === "host" ? "justify-end" : "justify-start"}`}>
                              <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl ${m.from === "host" ? "rounded-br-md" : "rounded-bl-md bg-gray-100"}`}
                                style={m.from === "host" ? { background: C, color: CT } : {}}>
                                <div className="text-sm font-medium leading-snug">{m.text}</div>
                                <div className={`text-[9px] mt-1 ${m.from === "host" ? "opacity-70" : "text-gray-400"}`}>{fmtStamp(m.time)}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 mt-4">
                          <input value={folderCoHostMsg} onChange={(e) => setFolderCoHostMsg(e.target.value)}
                            placeholder="Message your Co-Host…"
                            className="flex-1 min-w-0 px-4 py-3 rounded-full bg-gray-50 text-gray-800 placeholder-gray-400 outline-none text-sm font-medium" />
                          <button onClick={sendCoHostMessage} disabled={!folderCoHostMsg.trim()}
                            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition disabled:opacity-40"
                            style={{ background: C, color: CT }}>
                            <Send size={17} />
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] text-gray-400 text-center px-6">When multiple Co-Hosts are available, this becomes a full group planning chat</div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>


          {/* remove-guest confirmation */}
          {confirmRemove !== null && glist[confirmRemove] && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-10" onClick={() => setConfirmRemove(null)}>
              <div className="bg-white rounded-3xl p-6 w-full max-w-xs" onClick={(e) => e.stopPropagation()}
                style={{ animation: "ezSlideUp 0.2s ease-out" }}>
                <div className="text-lg font-black text-gray-900 text-center">Remove {glist[confirmRemove].name}?</div>
                <div className="text-xs text-gray-400 text-center mt-1.5">They'll be taken off the guest list for this event.</div>
                <div className="flex gap-2.5 mt-5">
                  <button onClick={() => setConfirmRemove(null)}
                    className="flex-1 py-3 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-500 active:scale-95 transition">
                    No, keep
                  </button>
                  <button onClick={() => removeGuestAt(confirmRemove)}
                    className="flex-1 py-3 rounded-xl font-bold text-sm bg-red-500 text-white active:scale-95 transition">
                    Yes, remove
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex">
            {[
              { k: "main", icon: Home, label: "Main" },
              { k: "status", icon: ClipboardList, label: "Status" },
              { k: "messages", icon: MessageCircle, label: "Messages" },
              { k: "guests", icon: Users, label: "Guests" },
              { k: "cohost", icon: Users, label: "Co-Host" },
            ].map(({ k, icon: Icon, label }) => (
              <button key={k} onClick={() => setFolderTab(k)}
                className="flex-1 py-3 pb-6 flex flex-col items-center gap-0.5 text-xs font-semibold"
                style={{ color: folderTab === k ? C : "#9ca3af" }}>
                <Icon size={20} /> {label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  // -------- Root: fade transition + global toast + invite modal --------
  const currentBooked = bookedEvents[folderIdx];
  return (
    <div>
      <style>{`
        @keyframes ezFadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .ez-screen { animation: ezFadeIn 0.28s ease-out; }
        @keyframes ezToastUp { from { opacity: 0; transform: translate(-50%, 16px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes ezSlideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @media (prefers-reduced-motion: reduce) { .ez-screen { animation: none; } }
      `}</style>
      <div key={screen + (detailVendor?.id || "") + currentCat} className="ez-screen">
        {renderScreen()}
      </div>
      {showInvite && currentBooked && InviteModal({ ev: currentBooked })}

      {/* Guest RSVP preview — what an invitee experiences, with two acquisition hooks */}
      {showGuestPreview && (() => {
        const ev = bookedEvents[folderIdx];
        if (!ev) { setShowGuestPreview(false); return null; }
        const vendorList = flatVendors(ev);
        const gd = ev.guestData;

        // Partial guest names — first initial visible, rest obscured
        const partialGuests = (ev.guestList || [])
          .filter((g) => g.status === "going" || g.status === "maybe")
          .slice(0, 3)
          .map((g) => ({
            ...g,
            obscuredName: g.name.split(" ").map((w, i) => (i === 0 ? w[0] + "•••" : w[0] + ".")).join(" "),
          }));
        const hiddenCount = Math.max(0, (gd?.going || 0) + (gd?.maybe || 0) - 3);
        const visibleVendors = vendorList.slice(0, 2);
        const blurredVendors = vendorList.slice(2);

        const PreviewBadge = () => (
          <div className="flex items-center justify-center gap-1.5 py-1.5 px-4" style={{ background: "rgba(0,0,0,0.3)" }}>
            <span className="text-[10px] font-bold text-white/70">👁 PREVIEW MODE — you are the host</span>
          </div>
        );
        const BackBar = ({ dark }) => (
          <button onClick={() => setShowGuestPreview(false)}
            className="w-full py-3 text-center font-bold text-xs flex-shrink-0 active:scale-95 transition"
            style={{ background: dark ? "rgba(0,0,0,0.35)" : "#f3f4f6", color: dark ? "rgba(255,255,255,0.6)" : "#9ca3af" }}>
            ← Back to my event
          </button>
        );

        // ── SCREEN 1: Invite Landing ──
        if (guestPreviewScreen === 1) return (
          <div className="fixed inset-0 z-[70] flex flex-col" style={{ background: `linear-gradient(160deg, #1a1a2e 0%, ${C} 100%)` }}>
            {PreviewBadge()}
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
              <div className="text-2xl font-black text-white/50">EZ</div>
              <div className="rounded-3xl p-6 text-center border border-white/20" style={{ background: "rgba(255,255,255,0.12)" }}>
                <div className="text-[10px] font-black tracking-[0.2em] uppercase text-white/60">You're Invited</div>
                <div className="text-5xl mt-2">{ev.emoji}</div>
                <div className="text-2xl font-black text-white mt-2 leading-tight">{ev.name}</div>
                <div className="text-sm font-semibold text-white/80 mt-1.5">📅 {ev.date}, {yearFor(ev.date)} · 📍 {ev.area}</div>
                {ev.startTime && <div className="text-sm font-semibold text-white/80 mt-0.5">🕒 {timeRange(ev)}</div>}
                <div className="text-xs text-white/40 mt-2">Hosted by you</div>
                <div className="mt-4 inline-block bg-white/20 rounded-full px-4 py-1.5 text-xs font-bold text-white">Tap to RSVP →</div>
              </div>
              <button onClick={() => setGuestPreviewScreen(2)}
                className="w-full py-4 rounded-2xl font-bold text-lg shadow-xl active:scale-95 transition"
                style={{ background: "white", color: C }}>
                RSVP Now →
              </button>
              <div className="text-center text-xs text-white/40">No account needed · 10 seconds</div>
              <div className="text-center text-xs text-white/30">View vendors & see who's going ↓</div>
            </div>
            {BackBar({ dark: true })}
          </div>
        );

        // ── SCREEN 2: RSVP Selection ──
        if (guestPreviewScreen === 2) return (
          <div className="fixed inset-0 z-[70] bg-white flex flex-col">
            {PreviewBadge()}
            <div className="px-5 py-4 flex-shrink-0" style={{ background: `linear-gradient(135deg, ${C}, ${CD})` }}>
              <div className="text-3xl text-center">{ev.emoji}</div>
              <div className="text-lg font-black text-white text-center mt-1">{ev.name}</div>
              <div className="text-xs text-white/70 text-center mt-0.5">
                {ev.date}, {yearFor(ev.date)}{ev.startTime ? ` · ${ev.startTime.label}` : ""} · {ev.area}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
              <div className="text-lg font-black text-gray-900">Will you be there?</div>
              {[
                { icon: "✓", label: "Going", sub: "I'll be there!", color: "#00B870", bg: "#E4FBF1" },
                { icon: "?", label: "Maybe", sub: "Not sure yet", color: "#B45309", bg: "#FEF3C7" },
                { icon: "✕", label: "Can't make it", sub: "I'll be missed!", color: "#B91C1C", bg: "#FEE2E2" },
              ].map((opt) => (
                <button key={opt.label} onClick={() => setGuestPreviewScreen(3)}
                  className="w-full rounded-2xl border-2 p-4 flex items-center gap-3 text-left active:scale-[0.97] transition"
                  style={{ borderColor: opt.color + "40", background: opt.bg }}>
                  <span className="text-2xl">{opt.icon}</span>
                  <div className="flex-1">
                    <div className="font-black" style={{ color: opt.color }}>{opt.label}</div>
                    <div className="text-xs text-gray-400">{opt.sub}</div>
                  </div>
                </button>
              ))}
              <div className="rounded-2xl bg-gray-50 px-4 py-3 text-sm text-gray-400">Leave a message (optional)</div>
            </div>
            {BackBar({})}
          </div>
        );

        // ── SCREEN 3: Confirmed + Hook 1 ──
        if (guestPreviewScreen === 3) return (
          <div className="fixed inset-0 z-[70] bg-white flex flex-col">
            {PreviewBadge()}
            <div className="px-5 py-6 text-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #00B870, #009159)" }}>
              <div className="text-5xl">🎉</div>
              <div className="text-2xl font-black text-white mt-2">You're going!</div>
              <div className="text-sm text-white/80 mt-1">The host has been notified ✓</div>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              <div className="rounded-2xl bg-gray-50 p-4 space-y-1">
                <div className="text-sm text-gray-500">📅 {ev.date}, {yearFor(ev.date)}{ev.startTime ? ` · ${ev.startTime.label}` : ""}</div>
                <div className="text-sm text-gray-500">📍 {ev.area}, Houston</div>
                <div className="text-sm text-gray-500">{ev.emoji} Hosted by you</div>
              </div>
              {/* HOOK 1 — future host acquisition */}
              <div className="rounded-2xl p-5 border-2" style={{ background: CS, borderColor: C }}>
                <div className="text-[10px] font-black uppercase tracking-wider mb-1" style={{ color: C }}>Planning your own event?</div>
                <div className="text-lg font-black text-gray-900 leading-snug">EZ makes it this easy 🎉</div>
                <div className="text-xs text-gray-500 mt-1.5 mb-4 leading-relaxed">
                  Browse local Houston vendors, set a budget, and book everything in one place — just like this party was planned.
                </div>
                <button onClick={() => ok("Sign up coming soon — EZ is launching in Houston soon! 🎉")}
                  className="w-full py-3.5 rounded-xl font-bold text-sm active:scale-95 transition" style={{ background: C, color: CT }}>
                  Start Planning for Free →
                </button>
              </div>
              <button onClick={() => setGuestPreviewScreen(4)}
                className="w-full text-center text-sm font-semibold active:scale-95 transition" style={{ color: C }}>
                See vendors & who else is going →
              </button>
            </div>
            {BackBar({})}
          </div>
        );

        // ── SCREEN 4: Event Details + Hook 2 ──
        if (guestPreviewScreen === 4) return (
          <div className="fixed inset-0 z-[70] bg-white flex flex-col">
            {PreviewBadge()}
            <div className="bg-white px-5 pt-4 pb-3 border-b border-gray-100 flex-shrink-0">
              <div className="text-xl font-black text-gray-900">{ev.emoji} {ev.name}</div>
              <div className="text-xs text-gray-400 mt-0.5">{ev.date}, {yearFor(ev.date)} · {ev.area} · {gd?.going || 0} going</div>
            </div>
            <div className="flex-1 overflow-y-auto pb-4">
              {/* Vendors — first 2 visible, rest blurred (FOMO mechanic) */}
              <div className="px-5 pt-4 pb-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-3">Who's making it happen</div>
                <div className="space-y-2.5">
                  {visibleVendors.map(({ cat, vendor }) => (
                    <div key={vendor.id} className="flex items-center gap-3 bg-gray-50 rounded-2xl p-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, ${vendor.g[0]}, ${vendor.g[1]})` }}>{vendor.e}</div>
                      <div>
                        <div className="font-bold text-gray-900 text-sm">{vendor.name}</div>
                        <div className="text-xs text-gray-400">{cat}</div>
                      </div>
                    </div>
                  ))}
                  {blurredVendors.map(({ cat, vendor }) => (
                    <div key={vendor.id} className="flex items-center gap-3 bg-gray-50 rounded-2xl p-3 relative overflow-hidden"
                      style={{ filter: "blur(3px)", userSelect: "none", pointerEvents: "none" }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, ${vendor.g[0]}, ${vendor.g[1]})` }}>{vendor.e}</div>
                      <div>
                        <div className="font-bold text-gray-900 text-sm">{vendor.name}</div>
                        <div className="text-xs text-gray-400">{cat}</div>
                      </div>
                    </div>
                  ))}
                  {blurredVendors.length > 0 && (
                    <div className="text-center text-xs text-gray-400 font-semibold -mt-1">
                      🔒 {blurredVendors.length} more vendor{blurredVendors.length > 1 ? "s" : ""} — create an account to see who
                    </div>
                  )}
                </div>
              </div>
              <div className="h-px bg-gray-100 mx-5 my-4" />
              {/* HOOK 2 — guest list, partially visible */}
              <div className="px-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-gray-400">Who else is going</div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: "#FEF3C7", color: "#B45309" }}>
                    {(gd?.going || 0) + (gd?.maybe || 0)} responded
                  </span>
                </div>
                <div className="space-y-2 mb-3">
                  {partialGuests.map((g, i) => (
                    <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2.5">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-black flex-shrink-0"
                        style={{ background: g.color }}>{g.name[0]}</div>
                      <div className="font-bold text-gray-900 text-sm flex-1">{g.obscuredName}</div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                        style={g.status === "going" ? { background: "#DCFCE7", color: "#15803D" } : { background: "#FEF3C7", color: "#B45309" }}>
                        {g.status === "going" ? "✓ Going" : "? Maybe"}
                      </span>
                    </div>
                  ))}
                </div>
                {hiddenCount > 0 && (
                  <div className="flex items-center gap-2 mb-3 px-1">
                    {[...Array(Math.min(4, hiddenCount))].map((_, i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white flex-shrink-0"
                        style={{ background: ["#fca5a5", "#93c5fd", "#86efac", "#c4b5fd"][i], filter: "blur(2px)", marginRight: i < 3 ? "-8px" : "0" }} />
                    ))}
                    <span className="text-xs font-bold text-gray-400 ml-3">🔒 +{hiddenCount} more</span>
                  </div>
                )}
                <div className="rounded-2xl p-4 border-2 border-amber-200" style={{ background: "linear-gradient(135deg, #FFF7ED, #FEF3C7)" }}>
                  <div className="text-center text-2xl mb-1">🔒</div>
                  <div className="text-center font-black text-gray-900 text-sm">See the full guest list</div>
                  <div className="text-center text-xs text-gray-500 mt-1 mb-4 leading-relaxed px-2">
                    Create a free account to see everyone who's going — and get updates from the host directly.
                  </div>
                  <button onClick={() => ok("Sign up coming soon — EZ is launching in Houston soon! 🎉")}
                    className="w-full py-3.5 rounded-xl font-bold text-sm active:scale-95 transition" style={{ background: "#d97706", color: "white" }}>
                    Create Free Account →
                  </button>
                  <div className="text-center text-[10px] text-gray-400 mt-2">
                    Already have an account? <span style={{ color: C, fontWeight: 700 }}>Sign in</span>
                  </div>
                </div>
              </div>
            </div>
            {BackBar({})}
          </div>
        );

        return null;
      })()}
      {/* mandatory venue-change notice — NOT dismissible, must send to continue */}
      {showVenueAlert && (() => {
        const ev = bookedEvents[addOnFolderIdx];
        const others = ev ? flatVendors(ev).filter(({ vendor }) => vendor.id !== venueAddOn?.id) : [];
        return (
          <div className="fixed inset-0 bg-black/60 flex items-end justify-center z-50">
            <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 max-h-[88vh] overflow-y-auto" style={{ animation: "ezSlideUp 0.3s ease-out" }}>
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-3 text-2xl">📍</div>
              <div className="text-xl font-black text-gray-900 text-center">Heads up — your venue changed!</div>
              <div className="text-sm text-gray-500 text-center mt-2">
                You added <b>{venueAddOn?.name}</b> as your venue. Your already-booked vendors need the new address — send them an update now.
              </div>
              {others.length > 0 && (
                <div className="mt-4 rounded-2xl bg-gray-50 p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2">Going to {others.length} vendor{others.length === 1 ? "" : "s"}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {others.map(({ vendor }) => (
                      <span key={vendor.id} className="text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-gray-100 text-gray-700">{vendor.e} {vendor.name}</span>
                    ))}
                  </div>
                </div>
              )}
              <textarea value={venueBlastText} onChange={(e) => setVenueBlastText(e.target.value)} rows={4}
                className="w-full mt-4 px-4 py-3 rounded-xl bg-gray-50 text-gray-800 outline-none text-sm font-medium resize-none" />
              <div className="text-[10px] text-gray-400 mt-2 text-center">Required vendor notice — doesn't use any of your 3 guest updates</div>
              <button onClick={sendVenueBlast} disabled={!venueBlastText.trim()}
                className="w-full mt-3 py-4 rounded-2xl font-bold text-base shadow-md active:scale-95 transition disabled:opacity-40"
                style={{ background: C, color: CT }}>
                Send Update to All Vendors →
              </button>
            </div>
          </div>
        );
      })()}
      {/* EZ Cash ledger — account-level, all events */}
      {showEzLedger && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setShowEzLedger(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}
            style={{ animation: "ezSlideUp 0.3s ease-out" }}>
            <div className="flex items-center justify-between">
              <div className="text-xl font-black text-gray-900">💰 EZ Cash</div>
              <button onClick={() => setShowEzLedger(false)} className="text-gray-300"><X size={20} /></button>
            </div>
            <div className="text-4xl font-black mt-2" style={{ color: C }}>{money(ezBalance)}</div>
            <div className="text-xs text-gray-400 mt-1">Your contributions across all events</div>
            <div className="text-[10px] text-gray-400 mt-1.5">EZ Cash is not a bank account and is not FDIC insured. Funds are held by our payments partner.</div>
            <div className="mt-5 space-y-3">
              {ezLedger.length === 0 && (
                <div className="rounded-2xl bg-gray-50 p-5 text-sm text-gray-400 text-center leading-relaxed">
                  No contributions yet — mark guests as Contributors on any event to start collecting funds toward your party costs.
                </div>
              )}
              {ezLedger.map((en, i) => (
                <div key={en.timestamp + i} className="flex items-center gap-3 pb-3 border-b border-gray-50">
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-bold truncate ${en.status === "paid" ? "text-gray-900" : "text-gray-400"}`}>{en.name}</div>
                    <div className="text-[11px] text-gray-400 truncate">{en.eventName}{en.eventName ? " · " : ""}{fmtStamp(en.timestamp)}</div>
                  </div>
                  {en.status === "paid" ? (
                    <div className="text-sm font-black shrink-0" style={{ color: "#15803D" }}>+{money(en.amount)}</div>
                  ) : (
                    <div className="text-sm font-bold text-gray-400 shrink-0">{money(en.amount)} · Pending</div>
                  )}
                </div>
              ))}
            </div>
            {ezBalance > 0 && (() => {
              // Three user types: paid-in-full ✅ withdraw · payment plan ✅ withdraw (contractual
              // schedule, separate obligation) · 50% deposit with no plan ❌ — balance comes first.
              const hasUnpaidDeposit = bookedEvents.some((e) => !e.paidInFull && !e.plan);
              const canApply = bookedEvents.some((e) => !e.paidInFull && !e.plan && e.total * DEPOSIT_RATE <= ezBalance);
              if (!hasUnpaidDeposit) return (
                <button onClick={() => { const amt = ezBalance; setEzBalance(0); ok(`Transfer of $${amt} initiated. Arrives in 1–3 business days via EZ Pay.`); }}
                  className="w-full mt-5 py-3.5 rounded-2xl font-bold text-sm border-2 bg-white active:scale-95 transition"
                  style={{ borderColor: C, color: C }}>
                  Withdraw to Bank / Debit →
                </button>
              );
              return (
                <div className="mt-5 space-y-2.5">
                  <button disabled
                    className="w-full py-3.5 rounded-2xl font-bold text-sm border-2 border-gray-200 text-gray-300 bg-white">
                    Withdraw to Bank / Debit →
                  </button>
                  <div className="text-[11px] text-gray-400 text-center px-3 leading-relaxed">
                    You have an outstanding event balance — pay it off or apply your EZ Cash toward it before withdrawing.
                  </div>
                  {canApply && (
                    <button onClick={applyEzCashToBalance}
                      className="w-full py-3.5 rounded-2xl font-bold text-sm border-2 bg-white active:scale-95 transition"
                      style={{ borderColor: C, color: C }}>
                      Apply to Balance →
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Notifications panel */}
      {showNotifs && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setShowNotifs(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}
            style={{ animation: "ezSlideUp 0.3s ease-out" }}>
            <div className="flex items-center justify-between">
              <div className="text-xl font-black text-gray-900">Notifications</div>
              <button onClick={() => setNotifCount(0)} className="text-xs font-bold" style={{ color: C }}>Mark all read</button>
            </div>
            <div className="mt-4 space-y-3">
              {notifs.length === 0 && (
                <div className="text-center text-gray-400 text-sm py-8">No notifications yet</div>
              )}
              {notifs.map((n, i) => (
                <div key={n.time + i} className="pb-3 border-b border-gray-50">
                  <div className="text-sm font-semibold text-gray-800 leading-snug">{n.msg}</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">{fmtStamp(n.time)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Money request modal — must send or cancel, backdrop locked */}
      {showRequestModal && requestTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-end justify-center z-50">
          <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10" style={{ animation: "ezSlideUp 0.3s ease-out" }}>
            <div className="text-xl font-black text-gray-900 text-center">Request from {requestTarget.guest.name}</div>
            <div className="text-xs text-gray-400 text-center mt-1.5">They'll get a notification with your request amount</div>
            <div className="mt-6 flex items-center justify-center gap-1">
              <span className="text-4xl font-black" style={{ color: C }}>$</span>
              <input value={requestAmount} onChange={(e) => setRequestAmount(e.target.value.replace(/[^0-9]/g, "").slice(0, 5))}
                inputMode="numeric" pattern="[0-9]*" placeholder="0" autoFocus
                className="text-5xl font-black text-gray-900 placeholder-gray-200 outline-none bg-transparent w-40 text-center" />
            </div>
            <div className="text-[11px] text-gray-300 text-center mt-1">Enter amount</div>
            <button onClick={sendMoneyRequest} disabled={!(+requestAmount > 0)}
              className="w-full mt-6 py-4 rounded-2xl font-bold text-base shadow-md active:scale-95 transition disabled:opacity-40"
              style={{ background: C, color: CT }}>
              Send Request →
            </button>
            <button onClick={() => { setShowRequestModal(false); setRequestAmount(""); setRequestTarget(null); }}
              className="w-full mt-3 text-sm font-bold text-gray-400 active:scale-95 transition">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Contributor detail — live timeline (refreshes if payment lands while open) */}
      {showContributorDetail && (() => {
        const c0 = showContributorDetail;
        const c = bookedEvents[folderIdx]?.contributors?.find((x) => x.requestedAt === c0.requestedAt && x.guestIdx === c0.guestIdx) || c0;
        return (
          <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setShowContributorDetail(null)}>
            <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10" onClick={(e) => e.stopPropagation()}
              style={{ animation: "ezSlideUp 0.3s ease-out" }}>
              <div className="text-xl font-black text-gray-900">{c.name}'s Contribution</div>
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="w-3 h-3 rounded-full mt-1 shrink-0" style={{ background: c.status === "paid" ? C : "#D1D5DB" }} />
                  <div>
                    <div className="text-sm font-bold text-gray-900">You requested {money(c.requestedAmount)}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">{fmtStamp(c.requestedAt)}</div>
                  </div>
                </div>
                {c.status === "paid" ? (
                  <div className="flex items-start gap-3">
                    <span className="w-3 h-3 rounded-full mt-1 shrink-0" style={{ background: "#15803D" }} />
                    <div>
                      <div className="text-sm font-bold" style={{ color: "#15803D" }}>{c.name} paid {money(c.paidAmount)} ✓</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">{fmtStamp(c.paidAt)}</div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <span className="w-3 h-3 rounded-full mt-1 shrink-0 border-2 border-gray-300 bg-white" />
                    <div className="text-sm font-semibold text-gray-400">Request pending · sent {fmtStamp(c.requestedAt)}</div>
                  </div>
                )}
              </div>
              <button onClick={() => setShowContributorDetail(null)}
                className="w-full mt-6 py-3.5 rounded-2xl font-bold text-sm border-2 border-gray-200 text-gray-500 active:scale-95 transition">
                Close
              </button>
            </div>
          </div>
        );
      })()}

      {/* Remove Co-Host confirmation */}
      {confirmRemoveCoHost && bookedEvents[folderIdx]?.coHost && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-10" onClick={() => setConfirmRemoveCoHost(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-xs" onClick={(e) => e.stopPropagation()} style={{ animation: "ezSlideUp 0.2s ease-out" }}>
            <div className="text-lg font-black text-gray-900 text-center">Remove {bookedEvents[folderIdx].coHost.name} as Co-Host?</div>
            <div className="text-xs text-gray-400 text-center mt-1.5">They'll lose access to this event and your planning chat will be cleared.</div>
            <div className="flex gap-2.5 mt-5">
              <button onClick={() => setConfirmRemoveCoHost(false)}
                className="flex-1 py-3 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-500 active:scale-95 transition">
                No, keep
              </button>
              <button onClick={removeCoHost}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-red-500 text-white active:scale-95 transition">
                Yes, remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refund confirmation */}
      {confirmRefund && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-10" onClick={() => setConfirmRefund(null)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-xs" onClick={(e) => e.stopPropagation()} style={{ animation: "ezSlideUp 0.2s ease-out" }}>
            <div className="text-lg font-black text-gray-900 text-center">Refund {money(confirmRefund.paidAmount)} to {confirmRefund.name}?</div>
            <div className="text-xs text-gray-400 text-center mt-1.5">This deducts from your EZ Cash and marks their request pending again.</div>
            <div className="flex gap-2.5 mt-5">
              <button onClick={() => setConfirmRefund(null)}
                className="flex-1 py-3 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-500 active:scale-95 transition">
                No, keep
              </button>
              <button onClick={doRefund}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-red-500 text-white active:scale-95 transition">
                Yes, refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* One-time prototype disclaimer — legal notice #1 */}
      {showProtoDisclaimer && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[90] px-7">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm text-center" style={{ animation: "ezSlideUp 0.3s ease-out" }}>
            <div className="text-3xl">🛠️</div>
            <div className="text-xl font-black text-gray-900 mt-2">Prototype Demo</div>
            <div className="text-sm text-gray-500 mt-2 leading-relaxed">
              This app is for demonstration purposes only. No real bookings, payments, or transactions can be made. All vendors, prices, reviews, and ratings are simulated sample data.
            </div>
            <button onClick={() => setShowProtoDisclaimer(false)}
              className="w-full mt-5 py-3.5 rounded-2xl font-bold active:scale-95 transition"
              style={{ background: C, color: CT }}>
              Got it →
            </button>
          </div>
        </div>
      )}

      {/* Vendor notifications — navy themed */}
      {showVendorNotifs && (
        <div className="fixed inset-0 bg-black/60 flex items-end justify-center z-50" onClick={() => setShowVendorNotifs(false)}>
          <div className="rounded-t-3xl w-full max-w-md p-6 pb-10 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}
            style={{ background: VCARD, animation: "ezSlideUp 0.3s ease-out" }}>
            <div className="flex items-center justify-between">
              <div className="text-xl font-black text-white">Notifications</div>
              <button onClick={() => setVendorNotifCount(0)} className="text-xs font-bold" style={{ color: VG }}>Mark all read</button>
            </div>
            <div className="mt-4 space-y-3">
              {vendorNotifs.length === 0 && (
                <div className="text-center text-gray-500 text-sm py-8">No notifications yet</div>
              )}
              {vendorNotifs.map((n, i) => (
                <div key={n.time + i} className="pb-3 border-b" style={{ borderColor: "#283548" }}>
                  <div className="text-sm font-semibold text-white leading-snug">{n.msg}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{fmtStamp(n.time)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Planning Menu — wallet, alerts, and a safe exit that never loses progress */}
      {showPlanningMenu && isPlanning && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50"
          onClick={() => setShowPlanningMenu(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: "ezSlideUp 0.3s ease-out" }}>
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            {event.type && (
              <>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Currently planning</div>
                <div className="rounded-2xl p-4 mb-4 border border-gray-100" style={{ background: CS }}>
                  <div className="font-black text-gray-900">{eventEmoji} {eventName || autoName}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {currentCat && catItems(currentCat).length > 0
                      ? `${currentCat} · ${cartTotal > 0 ? money(cartTotal) + " in cart" : "browsing"}`
                      : currentCat
                        ? `Browsing ${currentCat}`
                        : "Setting up your event"}
                  </div>
                </div>
              </>
            )}
            <div className="space-y-2">
              <button onClick={() => { setShowPlanningMenu(false); setShowEzLedger(true); }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl active:scale-[0.98] transition"
                style={{ background: CS }}>
                <span className="text-lg">💰</span>
                <div className="flex-1 text-left">
                  <div className="font-black text-sm" style={{ color: C }}>EZ Cash</div>
                  <div className="text-xs text-gray-400">{money(ezBalance)} available</div>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
              </button>
              <button onClick={() => { setShowPlanningMenu(false); setShowNotifs(true); setNotifCount(0); }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-gray-50 active:scale-[0.98] transition">
                <span className="text-lg">🔔</span>
                <div className="flex-1 text-left">
                  <div className="font-black text-sm text-gray-900">Notifications</div>
                  <div className="text-xs text-gray-400">{notifCount > 0 ? `${notifCount} new` : "All caught up"}</div>
                </div>
                {notifCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shrink-0">{notifCount}</span>
                )}
                <ChevronRight size={16} className="text-gray-300" />
              </button>
              <button onClick={() => { setPlanningResume({ screen, catIndex, detailVendor }); setShowPlanningMenu(false); setScreen("hub"); }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-gray-50 active:scale-[0.98] transition">
                <span className="text-lg">🏠</span>
                <div className="flex-1 text-left">
                  <div className="font-black text-sm text-gray-900">Go to Hub</div>
                  <div className="text-xs text-gray-400">Your progress is saved</div>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
              </button>
              {planningResume && (
                <button onClick={() => { setScreen(planningResume.screen); setCatIndex(planningResume.catIndex); setDetailVendor(planningResume.detailVendor); setShowPlanningMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl active:scale-[0.98] transition"
                  style={{ background: C, color: CT }}>
                  <span className="text-lg">🎉</span>
                  <div className="flex-1 text-left">
                    <div className="font-black text-sm">Resume Planning →</div>
                    <div className="text-xs opacity-80">
                      Back to {planningResume.screen === "detail" ? detailVendor?.name || "vendor" : planningResume.screen === "browse" ? activeCats[planningResume.catIndex] || "browse" : planningResume.screen}
                    </div>
                  </div>
                </button>
              )}
            </div>
            <button onClick={() => setShowPlanningMenu(false)}
              className="w-full mt-4 py-3 rounded-2xl font-bold text-sm text-gray-400 bg-gray-50 active:scale-95 transition">
              Keep Planning
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-8 left-1/2 z-[60] px-5 py-3 rounded-full font-bold text-sm shadow-2xl whitespace-nowrap"
          style={{
            background: toast.type === "error" ? "#DC2626" : "#1A1A2E",
            color: "#fff", transform: "translateX(-50%)", animation: "ezToastUp 0.25s ease-out",
          }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}