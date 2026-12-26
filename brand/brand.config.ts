/**
 * Brand configuration — the single file to edit when re-skinning this
 * template for a new bakery client. Components never hardcode brand facts;
 * they read them from here (via `lib/content.ts`).
 *
 * Everything marked PLACEHOLDER must be replaced with the client's real
 * details before launch (search engines and AI answer engines cross-check
 * name / address / phone against Google Business Profile listings).
 */

export type DayHours = { day: "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su"; opens: string; closes: string };

/** The GA id is written into an inline script, so accept only a real one. */
const gaId = process.env.NEXT_PUBLIC_GA_ID ?? "";

export const brand = {
  /** Shown as the logo wordmark and in titles. */
  name: "Cookie Heaven",
  shortName: "Cookie Heaven",
  tagline: "Molten-centre cookies, baked cookie tubs & slow coffee",
  description:
    "Cookie Heaven is an artisanal cookie bakery and coffee bar. We bake molten-centre cookies, warm cookie tubs with gooey chocolate cores, and pour small-batch coffee, fresh every morning, for pickup and local delivery.",

  /** Canonical origin used for metadata, sitemap, JSON-LD. PLACEHOLDER */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://cookie-heaven.example.com",

  /** True while the site is a concept/demo: shows a "concept" note, hides unverifiable schema. */
  isConcept: true,

  locale: "en_US",
  currency: "USD",
  currencySymbol: "$",
  priceRange: "$$",

  /** PLACEHOLDER contact details (name / address / phone). */
  contact: {
    phone: "+1-555-010-2024",
    email: "hello@cookie-heaven.example.com",
    street: "128 Crumb Lane",
    locality: "Brooklyn",
    region: "NY",
    postalCode: "11201",
    country: "US",
    geo: { lat: 40.6928, lng: -73.9903 },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=40.6928,-73.9903",
  },

  hours: [
    { day: "Mo", opens: "08:00", closes: "20:00" },
    { day: "Tu", opens: "08:00", closes: "20:00" },
    { day: "We", opens: "08:00", closes: "20:00" },
    { day: "Th", opens: "08:00", closes: "21:00" },
    { day: "Fr", opens: "08:00", closes: "22:00" },
    { day: "Sa", opens: "09:00", closes: "22:00" },
    { day: "Su", opens: "09:00", closes: "19:00" },
  ] satisfies DayHours[],

  social: {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
  },

  ordering: {
    freeDeliveryThreshold: 30,
    deliveryFee: 3.99,
    /** Minutes between pickup / delivery slots offered at checkout. */
    slotMinutes: 30,
    /** Earliest slot offered = now + lead time. */
    leadTimeMinutes: 30,
    /** Payment integration is intentionally not wired yet (concept phase). */
    paymentProvider: "none" as "none" | "stripe" | "shopify",
  },

  seo: {
    titleTemplate: "%s · Cookie Heaven",
    defaultTitle: "Cookie Heaven — Molten Cookies, Cookie Tubs & Coffee in Brooklyn",
    keywords: [
      "cookie tub",
      "molten chocolate cookie",
      "gooey cookies near me",
      "artisan cookie bakery",
      "cookie delivery Brooklyn",
      "iced latte",
      "cookie and coffee",
    ],
    /** Allow AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…). Toggle per client. */
    allowAiCrawlers: true,
    /** Only emit AggregateRating schema when reviews come from a verifiable source. */
    reviewsVerified: false,
  },

  analytics: {
    gaMeasurementId: /^G-[A-Z0-9]+$/.test(gaId) ? gaId : "",
  },

  /** Colour tokens. Scene colours live in content/scenes.ts. */
  colors: {
    cream: "#F5ECDF",
    dough: "#E7C9A0",
    caramel: "#C98A4B",
    cocoa: "#6B4329",
    chocolate: "#3A2316",
    espresso: "#24160E",
    milk: "#FBF7F0",
    accent: "#D9572B",
  },
} as const;

export type Brand = typeof brand;
