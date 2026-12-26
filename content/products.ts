/**
 * Menu content. Images follow a fixed file contract so placeholder art can be
 * swapped for real photography without code changes:
 *   public/menu/<slug>/whole.webp   – the product as served
 *   public/menu/<slug>/center.webp  – what the "break"/reveal interaction exposes
 */

export type Category = "cookies" | "tubs" | "coffee" | "combos";

/** How the card reacts to hover (desktop) or press-and-hold (mobile). */
export type Interaction = "break" | "crunch" | "lid" | "reveal";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  price: number;
  /** e.g. "120 g", "450 ml", "16 oz" */
  size: string;
  /** One-sentence direct answer used for cards, meta descriptions and AI answers. */
  summary: string;
  description: string;
  ingredients: string[];
  allergens: string[];
  /** Freshness / storage fact, quotable by answer engines. */
  keeps: string;
  howToEnjoy: string;
  interaction: Interaction;
  centerLabel: string;
  badges?: ("Bestseller" | "Baked today" | "New" | "Save $")[];
  pairsWith?: string[];
  faqs?: { q: string; a: string }[];
  /** Art direction for the placeholder generator. */
  art: {
    dough?: string;
    chips?: string;
    center: string;
    drink?: string;
  };
};

export const products: Product[] = [
  {
    slug: "molten-classic",
    name: "The Molten Classic",
    category: "cookies",
    price: 4.5,
    size: "120 g",
    summary:
      "A brown-butter chocolate chip cookie with a crisp golden edge and a molten dark-chocolate centre that stays gooey when warm.",
    description:
      "Our signature. Brown butter, two kinds of chocolate and a 48-hour rested dough, baked so the edge snaps and the heart flows. Break it warm and the dark-chocolate core stretches.",
    ingredients: ["Brown butter", "Dark chocolate 70%", "Milk chocolate", "Flour", "Brown sugar", "Free-range eggs", "Vanilla", "Sea salt"],
    allergens: ["Gluten", "Milk", "Eggs", "Soy"],
    keeps: "Best within 2 days at room temperature; 10 seconds in the microwave brings the centre back to molten.",
    howToEnjoy: "Warm for 10 seconds, break in half, and pair with an iced latte.",
    interaction: "break",
    centerLabel: "Molten dark chocolate",
    badges: ["Bestseller", "Baked today"],
    pairsWith: ["brown-sugar-iced-latte", "cookie-coffee-combo"],
    faqs: [
      { q: "Is the centre of the Molten Classic really gooey?", a: "Yes. A dark-chocolate ganache core is baked inside the dough, so the centre stays soft. Warm it for 10 seconds and it flows like lava." },
      { q: "How long does the Molten Classic stay fresh?", a: "Two days at room temperature in its box. After day one, a 10-second warm-up restores the gooey centre." },
    ],
    art: { dough: "#D9A86C", chips: "#3A2316", center: "#3B2214" },
  },
  {
    slug: "double-dark-lava",
    name: "Double Dark Lava",
    category: "cookies",
    price: 4.75,
    size: "125 g",
    summary: "A deep cocoa cookie filled with a flowing dark-chocolate lava centre: for serious chocolate lovers.",
    description:
      "Black cocoa dough, dark chocolate chunks and a ganache heart. Rich, barely sweet, and dramatic when you pull it apart.",
    ingredients: ["Black cocoa", "Dark chocolate 70%", "Butter", "Flour", "Cane sugar", "Eggs", "Espresso powder", "Sea salt"],
    allergens: ["Gluten", "Milk", "Eggs", "Soy"],
    keeps: "Best within 2 days; warm for 10 seconds to re-melt the centre.",
    howToEnjoy: "Break it warm over a cold glass of milk or a cappuccino.",
    interaction: "break",
    centerLabel: "Dark chocolate lava",
    badges: ["Baked today"],
    pairsWith: ["classic-cappuccino"],
    art: { dough: "#5A3622", chips: "#22130B", center: "#2A160C" },
  },
  {
    slug: "pistachio-cream-crush",
    name: "Pistachio Cream Crush",
    category: "cookies",
    price: 5.25,
    size: "130 g",
    summary: "A white-chocolate cookie with a silky pistachio-cream centre and a crunch of toasted pistachios.",
    description:
      "Toasted pistachio dough, white chocolate, and a pistachio-cream heart that oozes bright green when broken.",
    ingredients: ["Pistachio cream", "Toasted pistachios", "White chocolate", "Butter", "Flour", "Sugar", "Eggs"],
    allergens: ["Gluten", "Milk", "Eggs", "Tree nuts (pistachio)"],
    keeps: "Best within 2 days at room temperature.",
    howToEnjoy: "Enjoy at room temperature so the pistachio cream is soft and silky.",
    interaction: "break",
    centerLabel: "Pistachio cream",
    badges: ["New"],
    pairsWith: ["brown-sugar-iced-latte"],
    art: { dough: "#D8B98A", chips: "#F3EAD8", center: "#8FA34A" },
  },
  {
    slug: "salted-caramel-ember",
    name: "Salted Caramel Ember",
    category: "cookies",
    price: 4.75,
    size: "125 g",
    summary: "A chewy brown-sugar cookie hiding a burnt salted-caramel centre and flakes of sea salt.",
    description: "Dark brown sugar dough with a slow-cooked caramel core that pulls into long golden strands.",
    ingredients: ["Salted caramel", "Dark brown sugar", "Butter", "Flour", "Eggs", "Sea salt flakes"],
    allergens: ["Gluten", "Milk", "Eggs"],
    keeps: "Best within 2 days; warm for 8 seconds for maximum stretch.",
    howToEnjoy: "Warm it briefly, then pull it apart slowly for the caramel strands.",
    interaction: "break",
    centerLabel: "Salted caramel",
    pairsWith: ["cookie-butter-cold-brew"],
    art: { dough: "#C88D52", chips: "#7A4320", center: "#C27A2C" },
  },
  {
    slug: "crispy-hazelnut-crunch",
    name: "Crispy Hazelnut Crunch",
    category: "cookies",
    price: 3.95,
    size: "90 g",
    summary: "A thin, shatter-crisp cookie with roasted hazelnuts and milk chocolate, made for dunking.",
    description: "Thin and lacy, baked longer for a glassy snap. Roasted hazelnuts and milk chocolate in every bite.",
    ingredients: ["Roasted hazelnuts", "Milk chocolate", "Butter", "Flour", "Demerara sugar", "Eggs"],
    allergens: ["Gluten", "Milk", "Eggs", "Tree nuts (hazelnut)"],
    keeps: "Stays crisp for 5 days in an airtight tin.",
    howToEnjoy: "Dunk into a hot cappuccino for three seconds.",
    interaction: "crunch",
    centerLabel: "Crispy hazelnut crunch",
    pairsWith: ["classic-cappuccino"],
    art: { dough: "#C9925A", chips: "#5A3420", center: "#B97F45" },
  },
  {
    slug: "gooey-chocolate-cookie-tub",
    name: "Gooey Chocolate Cookie Tub",
    category: "tubs",
    price: 14,
    size: "450 ml · serves 2–3",
    summary:
      "A warm cookie baked in a tub with a molten chocolate core: dip a spoon straight into the gooey centre.",
    description:
      "Our Molten Classic dough baked deep in a tub so the edges caramelise and the middle stays a pool of melted chocolate. Comes with spoons.",
    ingredients: ["Brown butter cookie dough", "Dark chocolate ganache", "Milk chocolate", "Sea salt"],
    allergens: ["Gluten", "Milk", "Eggs", "Soy"],
    keeps: "Eat within 24 hours. Reheat for 30 seconds (lid off) to bring the core back to molten.",
    howToEnjoy: "Lid off, 30 seconds in the microwave, then dip straight into the centre.",
    interaction: "lid",
    centerLabel: "Molten chocolate core",
    badges: ["Bestseller"],
    pairsWith: ["brown-sugar-iced-latte", "classic-cappuccino"],
    faqs: [
      { q: "What is a cookie tub?", a: "A cookie tub is cookie dough baked deep in an oven-safe tub, so it has crisp caramelised edges and a soft, gooey centre you eat with a spoon, like a warm cookie skillet in a takeaway tub." },
      { q: "How do I reheat a cookie tub?", a: "Remove the lid and microwave for 30 seconds, or bake at 180°C / 350°F for 5 minutes. The chocolate core turns molten again." },
    ],
    art: { dough: "#D9A86C", chips: "#3A2316", center: "#3B2214" },
  },
  {
    slug: "nutella-lava-tub",
    name: "Hazelnut Lava Tub",
    category: "tubs",
    price: 15,
    size: "450 ml · serves 2–3",
    summary: "A baked cookie tub with a flowing chocolate-hazelnut spread centre and toasted hazelnut crumble.",
    description: "Cookie dough baked around a reservoir of chocolate-hazelnut spread, finished with toasted hazelnut crumble.",
    ingredients: ["Cookie dough", "Chocolate-hazelnut spread", "Toasted hazelnuts", "Milk chocolate"],
    allergens: ["Gluten", "Milk", "Eggs", "Soy", "Tree nuts (hazelnut)"],
    keeps: "Eat within 24 hours; reheat 30 seconds with the lid off.",
    howToEnjoy: "Share it warm with two spoons and a cold brew.",
    interaction: "lid",
    centerLabel: "Chocolate-hazelnut lava",
    pairsWith: ["cookie-butter-cold-brew"],
    art: { dough: "#C9925A", chips: "#5A3420", center: "#5B3218" },
  },
  {
    slug: "brown-sugar-iced-latte",
    name: "Brown Sugar Iced Latte",
    category: "coffee",
    price: 5.5,
    size: "16 oz",
    summary: "A double espresso shaken with brown-sugar syrup and poured over ice and cold milk.",
    description: "Our house espresso, brown sugar syrup and cold whole milk, poured over ice and stirred. Swap to oat at no charge.",
    ingredients: ["Double espresso", "Whole milk (or oat)", "Brown sugar syrup", "Ice"],
    allergens: ["Milk (oat available)"],
    keeps: "Made to order.",
    howToEnjoy: "Stir before your first sip so the espresso and milk blend.",
    interaction: "reveal",
    centerLabel: "Stirred & swirled",
    badges: ["Bestseller"],
    pairsWith: ["molten-classic"],
    art: { center: "#B07A4A", drink: "#A86F43" },
  },
  {
    slug: "cookie-butter-cold-brew",
    name: "Cookie Butter Cold Brew",
    category: "coffee",
    price: 5.75,
    size: "16 oz",
    summary: "An 18-hour cold brew topped with spiced cookie-butter cold foam.",
    description: "Slow-steeped for 18 hours, smooth and chocolatey, finished with a cloud of cookie-butter cold foam.",
    ingredients: ["18-hour cold brew", "Cookie butter cold foam", "Cream", "Ice"],
    allergens: ["Milk", "Gluten (cookie butter)"],
    keeps: "Made to order.",
    howToEnjoy: "Sip through the foam; don't stir.",
    interaction: "reveal",
    centerLabel: "Cookie-butter foam",
    pairsWith: ["salted-caramel-ember"],
    art: { center: "#C9925A", drink: "#4A2B18" },
  },
  {
    slug: "classic-cappuccino",
    name: "Classic Cappuccino",
    category: "coffee",
    price: 4.25,
    size: "8 oz",
    summary: "A double ristretto with velvety steamed milk and a thick, glossy foam cap.",
    description: "Balanced, sweet and silky: the perfect dunking partner for a crispy cookie.",
    ingredients: ["Double ristretto", "Steamed whole milk (or oat)"],
    allergens: ["Milk (oat available)"],
    keeps: "Made to order.",
    howToEnjoy: "Dunk a Crispy Hazelnut Crunch for three seconds.",
    interaction: "reveal",
    centerLabel: "Latte art",
    pairsWith: ["crispy-hazelnut-crunch"],
    art: { center: "#E9D6BC", drink: "#8A5A36" },
  },
  {
    slug: "cookie-coffee-combo",
    name: "Cookie + Coffee Combo",
    category: "combos",
    price: 9,
    size: "1 cookie + 1 coffee",
    summary: "Any molten cookie with a Brown Sugar Iced Latte, saving $1 on the pair.",
    description: "Our most-ordered pairing: a warm Molten Classic and a Brown Sugar Iced Latte.",
    ingredients: ["The Molten Classic", "Brown Sugar Iced Latte"],
    allergens: ["Gluten", "Milk", "Eggs", "Soy"],
    keeps: "Cookie best within 2 days; coffee made to order.",
    howToEnjoy: "Break the cookie, dip, sip, repeat.",
    interaction: "reveal",
    centerLabel: "Better together",
    badges: ["Save $"],
    pairsWith: ["box-of-six"],
    art: { dough: "#D9A86C", chips: "#3A2316", center: "#3B2214", drink: "#A86F43" },
  },
  {
    slug: "box-of-six",
    name: "Molten Box of Six",
    category: "combos",
    price: 24,
    size: "6 cookies",
    summary: "Six molten-centre cookies of your choice in a gift box, saving $3 against buying singles.",
    description: "Mix any six cookies. Packed warm in a kraft gift box: perfect for sharing, gifting or office treats.",
    ingredients: ["6 cookies of your choice"],
    allergens: ["Gluten", "Milk", "Eggs", "Soy", "May contain tree nuts"],
    keeps: "Best within 2 days at room temperature.",
    howToEnjoy: "Warm each cookie for 10 seconds before serving.",
    interaction: "lid",
    centerLabel: "Six molten cookies",
    badges: ["Save $"],
    art: { dough: "#D9A86C", chips: "#3A2316", center: "#3B2214" },
  },
];

export const categories: { id: Category; label: string; blurb: string }[] = [
  { id: "cookies", label: "Cookies", blurb: "Crisp edges, molten centres." },
  { id: "tubs", label: "Cookie Tubs", blurb: "Baked deep. Eaten with a spoon." },
  { id: "coffee", label: "Coffee", blurb: "Pulled to pair with every cookie." },
  { id: "combos", label: "Combos & Boxes", blurb: "Better together, for less." },
];

/** The products shown in the mobile quick-order row and "bestsellers". */
export const featuredSlugs = [
  "gooey-chocolate-cookie-tub",
  "molten-classic",
  "brown-sugar-iced-latte",
  "pistachio-cream-crush",
  "cookie-coffee-combo",
];
