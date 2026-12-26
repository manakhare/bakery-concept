import type { Metadata } from "next";
import { brand, categories, getProductsByCategory } from "@/lib/content";
import { breadcrumbs, graph, menu } from "@/lib/seo/jsonld";
import { ProductCard } from "@/components/menu/ProductCard";
import { Breadcrumbs, FinalCta, JsonLd, SectionHeading } from "@/components/sections/Sections";

export const metadata: Metadata = {
  title: "Menu: Molten Cookies, Cookie Tubs & Coffee",
  description: `The full ${brand.name} menu: molten-centre cookies, baked cookie tubs with gooey chocolate cores, iced lattes, cold brew and combos. Prices, sizes and allergens.`,
  alternates: { canonical: "/menu" },
};

export default function MenuPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Menu", path: "/menu" },
  ];
  return (
    <div className="bg-cream pb-10 pt-28 md:pt-36">
      <div className="container-x">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6">
          <SectionHeading
            as="h1"
            eyebrow="Baked every hour"
            title="The menu"
            intro="Cookies with something hidden inside, tubs you eat with a spoon, and coffee pulled to pair. Hover or press and hold any item to see its centre."
          />
        </div>
        <nav aria-label="Menu sections" className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="shrink-0 rounded-full bg-milk px-4 py-2 text-sm font-semibold ring-1 ring-espresso/10 hover:bg-dough/50">
              {c.label}
            </a>
          ))}
        </nav>

        {categories.map((c) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-24 pt-14">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id={`${c.id}-title`} className="display text-3xl font-semibold md:text-5xl">{c.label}</h2>
              <p className="hidden text-espresso/65 md:block">{c.blurb}</p>
            </div>
            <div className="product-grid mt-6">
              {getProductsByCategory(c.id).map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-20">
        <FinalCta />
      </div>
      <JsonLd data={graph(menu(), breadcrumbs(crumbs))} />
    </div>
  );
}
