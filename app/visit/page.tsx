import type { Metadata } from "next";
import { brand, faqs, fullAddress } from "@/lib/content";
import { bakery, breadcrumbs, faqPage, graph } from "@/lib/seo/jsonld";
import { Breadcrumbs, FaqList, JsonLd, SectionHeading, VisitSection } from "@/components/sections/Sections";

export const metadata: Metadata = {
  title: `Visit & Delivery: Cookie Bakery in ${brand.contact.locality}`,
  description: `${brand.name} is at ${fullAddress()}. Opening hours, pickup, and warm cookie delivery within 3 miles, free over $${brand.ordering.freeDeliveryThreshold}.`,
  alternates: { canonical: "/visit" },
};

export default function VisitPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Visit", path: "/visit" }];
  const visitFaqs = faqs.filter((f) => f.topic === "visit" || f.topic === "ordering");
  return (
    <div className="pt-28 md:pt-36">
      <div className="container-x">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6">
          <SectionHeading
            as="h1"
            eyebrow={`${brand.contact.locality}, ${brand.contact.region}`}
            title={`Find ${brand.name}`}
            intro={`${brand.name} is an artisan cookie bakery and coffee bar at ${fullAddress()}. Order ahead for pickup in about 20 minutes, or get warm cookies delivered within 3 miles.`}
          />
        </div>
      </div>
      <VisitSection />
      <section className="bg-dough/40 py-16" aria-labelledby="visit-faq">
        <div className="container-x">
          <h2 id="visit-faq" className="display text-3xl font-semibold md:text-5xl">Pickup & delivery questions</h2>
          <div className="mt-6">
            <FaqList items={visitFaqs} />
          </div>
        </div>
      </section>
      <JsonLd data={graph(bakery(), breadcrumbs(crumbs), faqPage(visitFaqs))} />
    </div>
  );
}
