import type { Bakery, BreadcrumbList, FAQPage, Menu, Organization, Product as SchemaProduct, WebSite, Article, Graph } from "schema-dts";
import { absoluteUrl, brand, categories, fullAddress, getProductsByCategory, productImage, ratingSummary, type Product } from "@/lib/content";

const BAKERY_ID = absoluteUrl("/#bakery");
const ORG_ID = absoluteUrl("/#organization");
const SITE_ID = absoluteUrl("/#website");
const MENU_ID = absoluteUrl("/menu#menu");

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

const aggregateRating = () =>
  brand.seo.reviewsVerified
    ? { "@type": "AggregateRating" as const, ratingValue: ratingSummary.value, reviewCount: ratingSummary.count }
    : undefined;

export function organization(): Organization {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: brand.name,
    url: brand.siteUrl,
    logo: absoluteUrl("/icon.svg"),
    sameAs: Object.values(brand.social),
  };
}

export function website(): WebSite {
  return { "@type": "WebSite", "@id": SITE_ID, url: brand.siteUrl, name: brand.name, description: brand.description, publisher: { "@id": ORG_ID } };
}

export function bakery(): Bakery {
  const c = brand.contact;
  return {
    "@type": "Bakery",
    "@id": BAKERY_ID,
    name: brand.name,
    description: brand.description,
    url: brand.siteUrl,
    telephone: c.phone,
    email: c.email,
    priceRange: brand.priceRange,
    image: absoluteUrl("/opengraph-image"),
    servesCuisine: ["Bakery", "Cookies", "Desserts", "Coffee"],
    address: {
      "@type": "PostalAddress",
      streetAddress: c.street,
      addressLocality: c.locality,
      addressRegion: c.region,
      postalCode: c.postalCode,
      addressCountry: c.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng },
    hasMap: c.mapsUrl,
    openingHoursSpecification: brand.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${{ Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" }[h.day]}` as never,
      opens: h.opens,
      closes: h.closes,
    })),
    hasMenu: { "@id": MENU_ID },
    acceptsReservations: false,
    parentOrganization: { "@id": ORG_ID },
    aggregateRating: aggregateRating(),
    potentialAction: {
      "@type": "OrderAction",
      target: { "@type": "EntryPoint", urlTemplate: absoluteUrl("/menu"), actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"] },
    },
  };
}

export function menu(): Menu {
  return {
    "@type": "Menu",
    "@id": MENU_ID,
    name: `${brand.name} menu`,
    url: absoluteUrl("/menu"),
    hasMenuSection: categories.map((c) => ({
      "@type": "MenuSection",
      name: c.label,
      description: c.blurb,
      hasMenuItem: getProductsByCategory(c.id).map((p) => ({
        "@type": "MenuItem",
        name: p.name,
        description: p.summary,
        url: absoluteUrl(`/menu/${p.slug}`),
        image: absoluteUrl(productImage(p.slug, "whole")),
        offers: { "@type": "Offer", price: p.price, priceCurrency: brand.currency },
      })),
    })),
  };
}

export function product(p: Product): SchemaProduct {
  return {
    "@type": "Product",
    "@id": absoluteUrl(`/menu/${p.slug}#product`),
    name: p.name,
    description: p.summary,
    image: [absoluteUrl(productImage(p.slug, "whole")), absoluteUrl(productImage(p.slug, "center"))],
    brand: { "@type": "Brand", name: brand.name },
    category: p.category,
    size: p.size,
    additionalProperty: [
      { "@type": "PropertyValue", name: "Allergens", value: p.allergens.join(", ") },
      { "@type": "PropertyValue", name: "Freshness", value: p.keeps },
    ],
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: brand.currency,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`/menu/${p.slug}`),
      seller: { "@id": BAKERY_ID },
    },
    aggregateRating: aggregateRating(),
  };
}

export function faqPage(items: { q: string; a: string }[]): FAQPage {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbs(items: { name: string; path: string }[]): BreadcrumbList {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function article(a: { title: string; description: string; date: string; author: string; path: string }): Article {
  return {
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    author: { "@type": "Person", name: a.author },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: absoluteUrl(a.path),
  };
}

export function graph(...nodes: unknown[]): Graph {
  return { "@context": "https://schema.org", "@graph": nodes as never };
}

export const addressLine = fullAddress;
