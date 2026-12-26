import type { Metadata } from "next";
import Link from "next/link";
import { brand, journal } from "@/lib/content";
import { breadcrumbs, graph } from "@/lib/seo/jsonld";
import { Breadcrumbs, JsonLd, SectionHeading } from "@/components/sections/Sections";

export const metadata: Metadata = {
  title: "Journal: Cookie Guides, Reheating Tips & Coffee Pairings",
  description: `Guides from the ${brand.name} kitchen: how to reheat a cookie tub, the best cookie and coffee pairings, and more.`,
  alternates: { canonical: "/journal" },
};

export default function JournalIndex() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Journal", path: "/journal" }];
  return (
    <div className="pb-24 pt-28 md:pt-36">
      <div className="container-x">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6">
          <SectionHeading as="h1" eyebrow="From the kitchen" title="Journal" intro="Practical guides from our bakers and baristas." />
        </div>
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {journal.map((j) => (
            <li key={j.slug} data-reveal="tile">
              <Link href={`/journal/${j.slug}`} className="block h-full rounded-[28px] bg-milk p-7 shadow-tile ring-1 ring-espresso/5 transition hover:-translate-y-0.5 hover:shadow-tile-lift">
                <p className="eyebrow text-caramel">{j.author} · <time dateTime={j.date}>{j.date}</time></p>
                <h2 className="display mt-3 text-2xl font-semibold leading-tight md:text-3xl">{j.title}</h2>
                <p className="mt-3 text-espresso/70">{j.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <JsonLd data={graph(breadcrumbs(crumbs))} />
    </div>
  );
}
