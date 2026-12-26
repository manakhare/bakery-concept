import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { brand, categories, formatPrice, getPairings, getProduct, getProducts, productImage } from "@/lib/content";
import { breadcrumbs, faqPage, graph, product as productLd } from "@/lib/seo/jsonld";
import { BreakableCookie } from "@/components/menu/BreakableCookie";
import { ProductCard, Badges } from "@/components/menu/ProductCard";
import { AddButton } from "@/components/cart/AddButton";
import { ViewItem } from "@/components/menu/ViewItem";
import { Breadcrumbs, FaqList, JsonLd } from "@/components/sections/Sections";

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/menu/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const title = `${p.name}: ${formatPrice(p.price)}`;
  return {
    title,
    description: p.summary,
    alternates: { canonical: `/menu/${p.slug}` },
    openGraph: { title: `${p.name} · ${brand.name}`, description: p.summary, images: [{ url: productImage(p.slug, "whole"), width: 640, height: 640, alt: p.name }] },
  };
}

/**
 * The shell (page frame + a skeleton shaped like the product layout) is shared
 * across every product link, so client navigations paint instantly; the
 * slug-specific body streams in. Listed slugs are still fully prerendered.
 */
export default function ProductPage({ params }: PageProps<"/menu/[slug]">) {
  return (
    <article className="bg-cream pb-20 pt-28 md:pt-36">
      <div className="container-x">
        <Suspense fallback={<ProductSkeleton />}>
          <ProductDetails params={params} />
        </Suspense>
      </div>
    </article>
  );
}

function ProductSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product" className="animate-pulse">
      <div className="h-4 w-48 rounded-full bg-espresso/10" />
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-14">
        <div className="aspect-square rounded-[32px] bg-gradient-to-b from-dough/50 to-milk" />
        <div>
          <div className="h-3 w-20 rounded-full bg-caramel/30" />
          <div className="mt-4 h-12 w-4/5 rounded-2xl bg-espresso/10 md:h-14" />
          <div className="mt-5 h-5 w-full rounded-full bg-espresso/10" />
          <div className="mt-2 h-5 w-2/3 rounded-full bg-espresso/10" />
          <div className="mt-8 h-9 w-24 rounded-full bg-espresso/10" />
          <div className="mt-6 h-12 w-full rounded-full bg-espresso/15 sm:w-56" />
        </div>
      </div>
    </div>
  );
}

async function ProductDetails({ params }: { params: PageProps<"/menu/[slug]">["params"] }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const category = categories.find((c) => c.id === p.category)!;
  const pairings = getPairings(p);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Menu", path: "/menu" },
    { name: p.name, path: `/menu/${p.slug}` },
  ];
  const faqs = [
    { q: `What is in the ${p.name}?`, a: `${p.summary} Ingredients: ${p.ingredients.join(", ")}.` },
    { q: `Does the ${p.name} contain allergens?`, a: `Yes: ${p.allergens.join(", ")}. Everything is made in a kitchen that also handles nuts, gluten, milk and eggs.` },
    { q: `How long does the ${p.name} stay fresh?`, a: p.keeps },
    ...(p.faqs ?? []),
  ];

  return (
    <>
      <ViewItem slug={p.slug} />
      <Breadcrumbs items={crumbs} />
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-14">
        <div className="relative rounded-[32px] bg-gradient-to-b from-dough/50 to-milk p-4 md:sticky md:top-28 md:self-start">
          <BreakableCookie product={p} priority />
          <Badges items={p.badges} className="mt-3 px-1" />
        </div>

        <div>
          <p className="eyebrow text-caramel">{category.label}</p>
          <h1 className="display mt-2 text-5xl font-semibold md:text-6xl">{p.name}</h1>
          <p className="mt-4 text-xl leading-relaxed text-espresso/80">{p.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <p className="text-3xl font-bold">{formatPrice(p.price)}</p>
            <p className="rounded-full bg-milk px-3 py-1 text-sm font-semibold ring-1 ring-espresso/10">{p.size}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <AddButton slug={p.slug} name={p.name} label={`Add to box · ${formatPrice(p.price)}`} openDrawer className="flex-1 sm:flex-none" />
          </div>
          <p className="mt-3 text-sm text-espresso/60">Pickup in ~20 min · delivery free over ${brand.ordering.freeDeliveryThreshold}</p>

          <p className="mt-8 text-lg leading-relaxed">{p.description}</p>

          <dl data-reveal="tile" className="mt-8 grid gap-4 rounded-[24px] bg-milk p-6 text-sm shadow-tile sm:grid-cols-2">
            <div>
              <dt className="eyebrow text-cocoa">Inside</dt>
              <dd className="mt-1 font-semibold">{p.centerLabel}</dd>
            </div>
            <div>
              <dt className="eyebrow text-cocoa">Size</dt>
              <dd className="mt-1">{p.size}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="eyebrow text-cocoa">Ingredients</dt>
              <dd className="mt-1">{p.ingredients.join(", ")}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="eyebrow text-cocoa">Allergens</dt>
              <dd className="mt-1">{p.allergens.join(", ")}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="eyebrow text-cocoa">Freshness</dt>
              <dd className="mt-1">{p.keeps}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="eyebrow text-cocoa">How to enjoy</dt>
              <dd className="mt-1">{p.howToEnjoy}</dd>
            </div>
          </dl>

          <section aria-labelledby="pfaq" className="mt-10">
            <h2 id="pfaq" className="display text-3xl font-semibold">Questions about the {p.name}</h2>
            <div className="mt-5">
              <FaqList items={faqs} />
            </div>
          </section>
        </div>
      </div>

      {pairings.length > 0 && (
        <section aria-labelledby="pairs" className="mt-20">
          <h2 id="pairs" className="display text-3xl font-semibold md:text-5xl">Pairs perfectly with</h2>
          <div className="product-grid mt-6">
            {pairings.map((x) => (
              <ProductCard key={x.slug} product={x} />
            ))}
          </div>
        </section>
      )}
      <JsonLd data={graph(productLd(p), breadcrumbs(crumbs), faqPage(faqs))} />
    </>
  );
}
