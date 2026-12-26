import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";
import { brand, getProducts, productImage, scenes } from "@/lib/content";
import { bakery, graph, organization, website } from "@/lib/seo/jsonld";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { StickyOrderBar } from "@/components/mobile/StickyOrderBar";
import { CookieLoader } from "@/components/loader/CookieLoader";
import { RevealOnView } from "@/components/motion/RevealOnView";
import { JsonLd } from "@/components/sections/Sections";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK", "opsz"], style: ["normal", "italic"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: { default: brand.seo.defaultTitle, template: brand.seo.titleTemplate },
  description: brand.description,
  applicationName: brand.name,
  keywords: [...brand.seo.keywords],
  category: "food",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: brand.name,
    locale: brand.locale,
    title: brand.seo.defaultTitle,
    description: brand.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: brand.seo.defaultTitle, description: brand.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#F5ECDF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Every image the loader fetches and decodes before revealing the site. */
const preloadImages = getProducts().flatMap((p) => [
  productImage(p.slug, "whole"),
  productImage(p.slug, "center"),
  ...(p.interaction === "lid" ? [`/menu/${p.slug}/lid.webp`] : []),
]);
const sceneIds = scenes.map((s) => s.id);

export default function RootLayout({ children }: LayoutProps<"/">) {
  const ga = brand.analytics.gaMeasurementId;
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} is-loading`}>
      <body className="min-h-svh antialiased">
        <noscript>
          <style>{`.loader{display:none!important}html.is-loading,html.is-loading body{overflow:auto!important}`}</style>
        </noscript>
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-espresso focus:px-4 focus:py-2 focus:text-milk">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
          <StickyOrderBar />
          <RevealOnView />
          <CookieLoader sceneIds={sceneIds} images={preloadImages} />
        </Providers>
        <JsonLd data={graph(organization(), website(), bakery())} />
        {ga && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
