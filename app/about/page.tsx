import type { Metadata } from "next";
import { brand, people } from "@/lib/content";
import { breadcrumbs, graph } from "@/lib/seo/jsonld";
import { Breadcrumbs, CraftSection, FinalCta, JsonLd, SectionHeading } from "@/components/sections/Sections";

export const metadata: Metadata = {
  title: "Our Craft: How We Bake Molten-Centre Cookies",
  description: `Meet the bakers behind ${brand.name}: 48-hour rested dough, frozen ganache cores and hourly small-batch baking for cookies that stay gooey in the middle.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Our craft", path: "/about" }];
  return (
    <div className="pt-28 md:pt-36">
      <div className="container-x pb-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <SectionHeading
            as="h1"
            eyebrow="Our story"
            title="We bake for the moment it breaks."
            intro={`${brand.name} started with one question: why do most cookies stop being exciting after the first bite? Ours hide something: a molten core, a cream centre, a caramel pull. We bake them in small batches every hour so you get them warm.`}
          />
          <div className="prose-bakery self-end">
            <h2>What makes a cookie “molten”?</h2>
            <p>
              A molten cookie has a soft, flowing centre: usually a ganache or cream core that’s frozen before baking, so the
              dough sets around it while it stays liquid. Pulling the cookie from the oven early keeps the edges crisp and the
              middle gooey.
            </p>
            <h2>Who bakes them?</h2>
            {people.map((p) => (
              <p key={p.name}>
                <strong>{p.name}</strong>, {p.role.toLowerCase()}: {p.bio}
              </p>
            ))}
          </div>
        </div>
      </div>
      <CraftSection />
      <FinalCta />
      <JsonLd
        data={graph(
          breadcrumbs(crumbs),
          ...people.map((p) => ({ "@type": "Person", name: p.name, jobTitle: p.role, worksFor: { "@id": new URL("/#organization", brand.siteUrl).toString() } })),
        )}
      />
    </div>
  );
}
