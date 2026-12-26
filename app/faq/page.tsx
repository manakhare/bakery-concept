import type { Metadata } from "next";
import { brand, faqs } from "@/lib/content";
import { breadcrumbs, faqPage, graph } from "@/lib/seo/jsonld";
import { Breadcrumbs, FaqList, FinalCta, JsonLd, SectionHeading } from "@/components/sections/Sections";

export const metadata: Metadata = {
  title: "FAQ: Cookie Tubs, Molten Cookies, Delivery & Allergens",
  description: `Answers about ${brand.name}: what a cookie tub is, how to reheat molten cookies, delivery areas, pickup, opening hours and allergens.`,
  alternates: { canonical: "/faq" },
};

const topics = [
  { id: "products", label: "Cookies & tubs" },
  { id: "ordering", label: "Ordering & delivery" },
  { id: "dietary", label: "Allergens & dietary" },
  { id: "visit", label: "Visiting" },
] as const;

export default function FaqPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }];
  return (
    <div className="pt-28 md:pt-36">
      <div className="container-x pb-20">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6">
          <SectionHeading as="h1" eyebrow="Good questions" title="Frequently asked questions" intro="Short, straight answers. Can’t find yours? Call or message us and we’ll reply within the hour." />
        </div>
        {topics.map((t) => {
          const items = faqs.filter((f) => f.topic === t.id);
          if (!items.length) return null;
          return (
            <section key={t.id} aria-labelledby={`faq-${t.id}`} className="mt-12">
              <h2 id={`faq-${t.id}`} className="display mb-4 text-3xl font-semibold">{t.label}</h2>
              <FaqList items={items} />
            </section>
          );
        })}
      </div>
      <FinalCta />
      <JsonLd data={graph(faqPage(faqs), breadcrumbs(crumbs))} />
    </div>
  );
}
