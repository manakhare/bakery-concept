import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { brand, deliveryAreas, getArea, getFeatured, fullAddress } from "@/lib/content";
import { bakery, breadcrumbs, faqPage, graph } from "@/lib/seo/jsonld";
import { Breadcrumbs, FaqList, FinalCta, JsonLd, SectionHeading } from "@/components/sections/Sections";
import { ProductCard } from "@/components/menu/ProductCard";

export function generateStaticParams() {
  return deliveryAreas.map((a) => ({ area: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/locations/[area]">): Promise<Metadata> {
  const { area } = await params;
  const a = getArea(area);
  if (!a) return {};
  return {
    title: `Cookie Delivery in ${a.name}: Warm Cookie Tubs & Coffee`,
    description: `Warm molten cookies, cookie tubs and iced coffee delivered to ${a.name} in ${a.eta} from ${brand.name}. Free delivery over $${brand.ordering.freeDeliveryThreshold}.`,
    alternates: { canonical: `/locations/${a.slug}` },
  };
}

/** Shared shell + skeleton; the area-specific copy streams in. */
export default function AreaPage({ params }: PageProps<"/locations/[area]">) {
  return (
    <div className="pt-28 md:pt-36">
      <div className="container-x pb-16">
        <Suspense fallback={<AreaSkeleton />}>
          <AreaBody params={params} />
        </Suspense>
      </div>
      <FinalCta />
    </div>
  );
}

function AreaSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading delivery area" className="animate-pulse">
      <div className="h-4 w-52 rounded-full bg-espresso/10" />
      <div className="mt-8 h-3 w-28 rounded-full bg-caramel/30" />
      <div className="mt-4 h-12 w-3/4 rounded-2xl bg-espresso/10 md:h-16" />
      <div className="mt-5 h-5 w-full max-w-xl rounded-full bg-espresso/10" />
      <div className="product-grid mt-14">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="aspect-[3/4] rounded-[28px] bg-milk" />
        ))}
      </div>
    </div>
  );
}

async function AreaBody({ params }: { params: PageProps<"/locations/[area]">["params"] }) {
  const { area } = await params;
  const a = getArea(area);
  if (!a) notFound();
  const crumbs = [{ name: "Home", path: "/" }, { name: "Visit", path: "/visit" }, { name: a.name, path: `/locations/${a.slug}` }];
  const faqs = [
    { q: `Do you deliver cookies to ${a.name}?`, a: `Yes. ${brand.name} delivers warm cookies, cookie tubs and coffee to ${a.name}, usually in ${a.eta}. Delivery is free on orders over $${brand.ordering.freeDeliveryThreshold}, otherwise $${brand.ordering.deliveryFee}.` },
    { q: `Where is the nearest cookie bakery to ${a.name}?`, a: `Our bakery is at ${fullAddress()}. ${a.blurb} You can also order ahead and pick up in about 20 minutes.` },
    { q: `What should I order for delivery to ${a.name}?`, a: `The Gooey Chocolate Cookie Tub travels best: it’s baked deep, so it stays warm and the molten core is still soft on arrival. Add a Brown Sugar Iced Latte for the full pairing.` },
  ];
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className="mt-6">
        <SectionHeading as="h1" eyebrow={`Delivery · ${a.eta}`} title={`Warm cookie delivery in ${a.name}`} intro={`${a.blurb} Molten-centre cookies, cookie tubs and coffee from ${brand.name}, delivered in ${a.eta}.`} />
      </div>
      <h2 className="display mt-14 text-3xl font-semibold">Most ordered in {a.name}</h2>
      <div className="product-grid mt-6">
        {getFeatured().slice(0, 4).map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
      <h2 className="display mt-16 text-3xl font-semibold">Delivery questions</h2>
      <div className="mt-6">
        <FaqList items={faqs} />
      </div>
      <JsonLd data={graph({ ...(bakery() as object), areaServed: { "@type": "Place", name: `${a.name}, ${brand.contact.locality}` } }, breadcrumbs(crumbs), faqPage(faqs))} />
    </>
  );
}
