import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { brand, dayName, formatTime, fullAddress, deliveryAreas } from "@/lib/content";

export function Footer() {
  const c = brand.contact;
  return (
    <footer className="bg-espresso pb-28 pt-16 text-milk md:pb-12">
      <div className="container-x grid gap-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="text-4xl"><Wordmark /></p>
          <p className="mt-3 text-sm leading-relaxed text-milk/70">{brand.tagline}.</p>
        </div>

        <address className="not-italic text-sm leading-relaxed text-milk/80">
          <p className="eyebrow mb-3 text-dough">Visit</p>
          <p>{fullAddress()}</p>
          <p className="mt-2">
            <a href={`tel:${c.phone}`} className="hover:text-dough">{c.phone}</a>
          </p>
          <p>
            <a href={`mailto:${c.email}`} className="hover:text-dough">{c.email}</a>
          </p>
          <p className="mt-2">
            <a href={c.mapsUrl} className="underline underline-offset-4 hover:text-dough" rel="noopener" target="_blank">
              Get directions
            </a>
          </p>
        </address>

        <div className="text-sm text-milk/80">
          <p className="eyebrow mb-3 text-dough">Hours</p>
          <ul className="space-y-0.5">
            {brand.hours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4">
                <span>{dayName(h.day)}</span>
                <span className="tabular-nums">{formatTime(h.opens)}–{formatTime(h.closes)}</span>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="text-sm text-milk/80">
          <p className="eyebrow mb-3 text-dough">Explore</p>
          <ul className="space-y-1.5">
            <li><Link href="/menu" className="hover:text-dough">Full menu</Link></li>
            <li><Link href="/about" className="hover:text-dough">How we bake</Link></li>
            <li><Link href="/journal" className="hover:text-dough">Journal</Link></li>
            <li><Link href="/faq" className="hover:text-dough">FAQ</Link></li>
            {deliveryAreas.map((a) => (
              <li key={a.slug}><Link href={`/locations/${a.slug}`} className="hover:text-dough">Cookie delivery in {a.name}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container-x mt-12 flex flex-col gap-2 border-t border-milk/10 pt-6 text-xs text-milk/50 md:flex-row md:justify-between">
        <p>© {brand.name}. Baked in {c.locality}, {c.region}.</p>
        {brand.isConcept && <p>Concept site: products, reviews and address are illustrative. No payments are processed.</p>}
      </div>
    </footer>
  );
}
