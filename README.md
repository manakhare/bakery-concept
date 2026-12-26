# Cookie Heaven

A concept site for an artisanal cookie bakery, built as a template that can be re-skinned for real clients. Next.js (App Router), Tailwind CSS v4, GSAP and Zustand.

## Run it

This project uses [pnpm](https://pnpm.io). The version is pinned in `package.json`.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build
pnpm start      # serve the production build
pnpm lint
```

## Make it a client's site

- `brand/brand.config.ts`: name, address, hours, colours, ordering rules. Replace everything marked PLACEHOLDER.
- `content/`: products, scroll scenes, FAQs, reviews, delivery areas, journal. The reviews are samples; replace them before launch.
- `.env.local`: `NEXT_PUBLIC_SITE_URL` (the live address) and `NEXT_PUBLIC_GA_ID` (optional Google Analytics ID).

## Replace the photos and footage

```bash
pnpm frames:from-video     # turn a clip into scroll frames
pnpm menu:from-photos      # turn cut-out photos into menu card layers
```

Each script lists its options in the comment at the top of the file in `scripts/`.

## Checkout

"Pay now" is a demo: no payment is taken and no order is sent. `lib/checkout.ts` is the one place to connect a payment provider. Recalculate prices on the server when you do; the cart total comes from the visitor's browser.
