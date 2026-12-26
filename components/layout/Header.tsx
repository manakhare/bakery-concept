import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { brand } from "@/brand/brand.config";
import { CartButton } from "./CartButton";

const nav = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "Our craft" },
  { href: "/visit", label: "Visit" },
  { href: "/faq", label: "FAQ" },
];

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="container-x pt-3">
        <div className="flex h-14 items-center justify-between gap-2 rounded-full bg-milk/80 pl-3.5 pr-1.5 shadow-[0_8px_30px_-18px_rgb(36_22_14/0.5)] ring-1 ring-espresso/5 backdrop-blur-md min-[400px]:gap-3 min-[400px]:pl-5 min-[400px]:pr-2">
          {/* Logo and actions never shrink into each other; spacing and the
              wordmark size scale down instead on narrow phones. */}
          <Link href="/" className="flex shrink-0 items-center gap-1.5 min-[400px]:gap-2" aria-label={`${brand.name}, home`}>
            <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0 min-[400px]:h-7 min-[400px]:w-7" aria-hidden>
              <circle cx="16" cy="16" r="14" fill="#D9A86C" />
              <circle cx="27" cy="9" r="5" fill="#FBF7F0" />
              <circle cx="11" cy="12" r="2.4" fill="#3A2316" />
              <circle cx="18" cy="19" r="2.8" fill="#3A2316" />
              <circle cx="10" cy="21" r="2" fill="#3A2316" />
            </svg>
            <Wordmark className="text-[clamp(1.05rem,4.8vw,1.35rem)]" />
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-7 text-sm font-semibold">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:text-caramel">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex shrink-0 items-center gap-0.5 min-[400px]:gap-1.5">
            <Link href="/menu" className="whitespace-nowrap px-2 py-2 text-sm font-semibold min-[400px]:px-3 md:hidden">
              Menu
            </Link>
            <CartButton />
          </div>
        </div>
      </div>
    </header>
  );
}
