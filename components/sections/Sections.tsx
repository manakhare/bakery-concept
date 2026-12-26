import Link from "next/link";
import { brand, craftSteps, dayName, deliveryAreas, formatTime, fullAddress, people, ratingSummary, reviews, getProduct, type Product, categories } from "@/lib/content";
import { ProductCard } from "@/components/menu/ProductCard";
import { MenuGrid } from "@/components/menu/MenuGrid";
import { ReviewCarousel } from "@/components/sections/ReviewCarousel";
import type { Faq } from "@/content/faqs";

export function SectionHeading({ eyebrow, title, intro, id, as: H = "h2" }: { eyebrow: string; title: string; intro?: string; id?: string; as?: "h1" | "h2" }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow text-caramel">{eyebrow}</p>
      <H id={id} className="display mt-3 text-4xl font-semibold md:text-6xl">
        {title}
      </H>
      {intro && <p className="mt-4 text-lg leading-relaxed text-espresso/75">{intro}</p>}
    </div>
  );
}

export function MenuSection({ products }: { products: Product[] }) {
  const cards = Object.fromEntries(products.map((p) => [p.slug, <ProductCard key={p.slug} product={p} />]));
  return (
    <section id="menu" aria-labelledby="menu-title" className="scroll-mt-20 bg-cream py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="menu-title"
            eyebrow="The menu · baked hourly"
            title="Hover to break. Hold to ooze."
            intro="Every cookie hides something: molten chocolate, pistachio cream, salted caramel. Hover (or press and hold on your phone) to see inside, then add it to your box in one tap."
          />
          <Link href="/menu" data-reveal="press" className="btn btn-ghost shrink-0 self-start md:self-auto">
            Full menu & allergens
          </Link>
        </div>
        <div className="mt-10">
          <MenuGrid categories={categories} products={products} cards={cards} />
        </div>
      </div>
    </section>
  );
}

export function Stars({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex text-accent ${className}`} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-4 w-4" fill={i < Math.round(value) ? "currentColor" : "none"} stroke="currentColor" aria-hidden>
          <path d="m10 1.8 2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8L10 1.8Z" />
        </svg>
      ))}
    </span>
  );
}

function ReviewCard({ review, repeat = false }: { review: (typeof reviews)[number]; repeat?: boolean }) {
  const p = getProduct(review.product);
  return (
    <figure className="flex h-full flex-col rounded-[24px] bg-milk p-6 shadow-tile">
      <Stars value={review.rating} />
      <blockquote className="mt-3 text-[1.05rem] leading-relaxed">“{review.text}”</blockquote>
      <figcaption className="mt-auto pt-4 text-sm font-semibold">
        {review.author}
        {p && (
          <Link href={`/menu/${p.slug}`} draggable={false} tabIndex={repeat ? -1 : undefined} className="block w-fit text-xs font-normal text-cocoa underline underline-offset-4">
            {p.name}
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

export function ReviewsSection() {
  return (
    <section aria-labelledby="reviews-title" className="overflow-x-clip bg-dough/40 py-20 md:py-28">
      <ReviewCarousel
        label="Customer reviews"
        items={reviews.map((r) => ({ id: r.author, card: <ReviewCard review={r} />, repeat: <ReviewCard review={r} repeat /> }))}
        header={
          <div>
            <SectionHeading id="reviews-title" eyebrow="Loved locally" title="Broken open. Never forgotten." />
            <p className="mt-5 flex items-center gap-3 text-sm font-semibold">
              <Stars value={ratingSummary.value} />
              {ratingSummary.value} from {ratingSummary.count.toLocaleString("en-US")} reviews
            </p>
          </div>
        }
      />
      {brand.isConcept && <p className="container-x text-xs text-espresso/65">Sample reviews for the concept.</p>}
    </section>
  );
}

export function CraftSection() {
  return (
    <section aria-labelledby="craft-title" className="bg-chocolate py-20 text-milk md:py-28">
      <div className="container-x grid gap-12 md:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow text-dough">How we bake</p>
          <h2 id="craft-title" className="display mt-3 text-4xl font-semibold md:text-6xl">
            Why our centres stay molten.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-milk/75">
            We rest every dough for 48 hours, freeze each ganache core, and bake in small batches every hour, so the edge
            sets crisp while the middle stays gooey.
          </p>
          <ul className="mt-8 space-y-4">
            {people.map((p) => (
              <li key={p.name} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-caramel font-display text-lg font-semibold text-espresso" aria-hidden>
                  {p.name.split(" ").map((n) => n[0]).join("")}
                </span>
                <p className="text-sm leading-relaxed text-milk/75">
                  <span className="block font-semibold text-milk">{p.name} · {p.role}</span>
                  {p.bio}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2">
          {craftSteps.map((s) => (
            <li key={s.n} data-reveal="tile" className="rounded-[24px] bg-[#46301f] p-6 shadow-tile-dark ring-1 ring-milk/10">
              <p className="display text-5xl text-caramel">{s.n}</p>
              <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-milk/70">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function VisitSection() {
  const c = brand.contact;
  return (
    <section aria-labelledby="visit-title" className="bg-cream py-20 md:py-28">
      <div className="container-x grid gap-10 md:grid-cols-2">
        <div>
          <SectionHeading
            id="visit-title"
            eyebrow={`Cookies near you · ${c.locality}`}
            title="Pick up warm, or we’ll bring them over."
            intro={`Find us at ${fullAddress()}. We deliver within about 3 miles in 30–45 minutes, free over $${brand.ordering.freeDeliveryThreshold}.`}
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={c.mapsUrl} target="_blank" rel="noopener" data-reveal="press" className="btn btn-primary">Get directions</a>
            <a href={`tel:${c.phone}`} data-reveal="press" className="btn btn-ghost">Call {c.phone}</a>
          </div>
          <p className="mt-8 eyebrow text-cocoa">We deliver to</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {deliveryAreas.map((a) => (
              <li key={a.slug} data-reveal="press">
                <Link href={`/locations/${a.slug}`} className="inline-block rounded-full bg-milk px-4 py-2 text-sm font-semibold ring-1 ring-espresso/10 hover:bg-dough/50">
                  {a.name} · {a.eta}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal="tile" className="rounded-[28px] bg-milk p-6 shadow-tile md:p-8">
          <h3 className="display text-2xl font-semibold">Opening hours</h3>
          <table className="mt-4 w-full text-sm">
            <tbody>
              {brand.hours.map((h) => (
                <tr key={h.day} className="border-b border-espresso/5 last:border-0">
                  <th scope="row" className="py-2 text-left font-medium">{dayName(h.day)}</th>
                  <td className="py-2 text-right tabular-nums">{formatTime(h.opens)} – {formatTime(h.closes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-espresso/65">Fresh batches every hour, on the hour.</p>
        </div>
      </div>
    </section>
  );
}

export function FaqList({ items, headingLevel = "h3" }: { items: Faq[] | { q: string; a: string }[]; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <div data-reveal="tile" className="divide-y divide-espresso/10 rounded-[28px] bg-milk px-5 shadow-tile md:px-8">
      {items.map((f, i) => (
        <details key={i} className="group py-5" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4">
            <H className="text-lg font-semibold leading-snug">{f.q}</H>
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream text-lg transition group-open:rotate-45" aria-hidden>
              +
            </span>
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-espresso/75">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ items }: { items: Faq[] }) {
  return (
    <section aria-labelledby="faq-title" className="bg-dough/40 py-20 md:py-28">
      <div className="container-x grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <div>
          <SectionHeading id="faq-title" eyebrow="Good questions" title="Everything about the goo." />
          <Link href="/faq" data-reveal="press" className="btn btn-ghost mt-8">All FAQs</Link>
        </div>
        <FaqList items={items} />
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="bg-accent py-16 text-white md:py-20">
      <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="display text-4xl font-semibold md:text-6xl">Still warm. Still gooey.</h2>
          <p className="mt-3 text-lg text-white/85">Order now for pickup in about 20 minutes, or delivery to your door.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/#menu" data-reveal="press" className="btn bg-white text-espresso hover:bg-milk">Order now</Link>
          <Link href="/menu" data-reveal="press" className="btn btn-ghost">See full menu</Link>
        </div>
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-espresso/60">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i === items.length - 1 ? <span aria-current="page" className="text-espresso">{it.name}</span> : <Link href={it.path} className="hover:text-espresso">{it.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
