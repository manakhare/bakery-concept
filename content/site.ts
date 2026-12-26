/**
 * Supporting content: reviews, delivery areas (local landing pages), the
 * craft story / people (E-E-A-T), and journal guides.
 *
 * Reviews are SAMPLE content for the concept. Replace with real, attributable
 * reviews (and set brand.seo.reviewsVerified) before launch.
 */

export const reviews = [
  { author: "Priya S.", rating: 5, text: "The cookie tub is ridiculous in the best way. Thirty seconds in the microwave and the middle was pure lava.", product: "gooey-chocolate-cookie-tub" },
  { author: "Marcus T.", rating: 5, text: "Molten Classic + iced latte is my Friday ritual now. Edge snaps, centre oozes.", product: "cookie-coffee-combo" },
  { author: "Elena R.", rating: 5, text: "Pistachio Cream Crush tastes like a holiday. Pre-ordered for pickup and it was still warm.", product: "pistachio-cream-crush" },
  { author: "Jordan K.", rating: 4, text: "Crispy Hazelnut Crunch dunked into a cappuccino is elite. Wish they made a bigger tin.", product: "crispy-hazelnut-crunch" },
  { author: "Noor A.", rating: 5, text: "Broke one open in the car and the caramel ran down my wrist. No regrets.", product: "salted-caramel-ember" },
  { author: "Danny W.", rating: 5, text: "Came in for a cookie, stayed for the latte. The brown sugar syrup is not too sweet.", product: "brown-sugar-iced-latte" },
  { author: "Sofia L.", rating: 4, text: "Shared a tub between three of us and still argued over the last spoonful.", product: "gooey-chocolate-cookie-tub" },
  { author: "Ben O.", rating: 5, text: "Ordered at my desk, picked up twenty minutes later, and the box was warm in my hands.", product: "molten-classic" },
];

export const ratingSummary = { value: 4.9, count: 1240 };

export type Area = { slug: string; name: string; eta: string; blurb: string };

export const deliveryAreas: Area[] = [
  { slug: "brooklyn-heights", name: "Brooklyn Heights", eta: "20–30 min", blurb: "Our home neighbourhood, so the cookies arrive warmest here." },
  { slug: "dumbo", name: "DUMBO", eta: "25–35 min", blurb: "Warm cookie tubs to your desk or the waterfront." },
  { slug: "park-slope", name: "Park Slope", eta: "30–45 min", blurb: "Weekend cookie boxes and iced lattes to your stoop." },
];

export const craftSteps = [
  { n: "01", title: "Rest the dough 48 hours", body: "Slow hydration deepens the brown-butter flavour and gives the edges their toffee snap." },
  { n: "02", title: "Freeze the core", body: "Each ganache or cream centre is portioned and frozen, so it stays molten while the dough bakes around it." },
  { n: "03", title: "Bake hourly, sell warm", body: "Small batches every hour from 8am. Nothing sits under a heat lamp." },
  { n: "04", title: "Pull a matching shot", body: "Our espresso is roasted medium-dark to cut through chocolate and caramel." },
];

export const people = [
  { name: "Ava Moreno", role: "Founder & head baker", bio: "Ten years in pastry kitchens before opening Cookie Heaven. Obsessed with the moment a cookie breaks." },
  { name: "Theo Park", role: "Head of coffee", bio: "Licensed Q-grader who designs every drink to pair with a cookie on the menu." },
];

export type JournalPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  sections: { h: string; p: string }[];
};

export const journal: JournalPost[] = [
  {
    slug: "how-to-reheat-a-cookie-tub",
    title: "How to reheat a cookie tub (and get the molten centre back)",
    description: "The quickest ways to re-melt a cookie tub’s chocolate core in a microwave, oven or air fryer, with timings.",
    date: "2026-11-02",
    author: "Ava Moreno",
    sections: [
      { h: "How long should I microwave a cookie tub?", p: "Take the lid off and microwave for 30 seconds on full power. If the centre still feels firm, add 10-second bursts. Over-heating dries the edges, so stop as soon as the middle wobbles." },
      { h: "Can I reheat a cookie tub in the oven?", p: "Yes. Remove the lid and bake at 180°C / 350°F for 5 minutes. The oven re-crisps the edges better than a microwave, so it’s the best option if you have time." },
      { h: "What about an air fryer?", p: "Lid off, 160°C / 320°F for 3 minutes. Cover loosely with foil after the first minute so the top doesn’t over-brown." },
      { h: "How long does a cookie tub last?", p: "Eat it within 24 hours of baking for the best texture. Keep it covered at room temperature; refrigerating firms the centre, though reheating will melt it again." },
    ],
  },
  {
    slug: "best-cookie-and-coffee-pairings",
    title: "The best cookie and coffee pairings, according to our baristas",
    description: "Which coffee goes with which cookie: matching molten chocolate, caramel and pistachio with espresso, cold brew and lattes.",
    date: "2026-10-18",
    author: "Theo Park",
    sections: [
      { h: "What coffee goes best with a chocolate cookie?", p: "A Brown Sugar Iced Latte. The cold milk softens dark chocolate’s bitterness, and the brown sugar echoes the cookie’s toffee edge." },
      { h: "What should I drink with a caramel cookie?", p: "Cookie Butter Cold Brew. Cold brew’s low acidity lets the salted caramel shine, and the spiced foam ties it together." },
      { h: "Which cookie is best for dunking?", p: "A thin, crispy cookie such as our Crispy Hazelnut Crunch. Dunk it in a cappuccino for three seconds: long enough to soften, not long enough to collapse." },
    ],
  },
];
