/**
 * FAQs are written answer-first (40–60 words) so search snippets, voice
 * assistants and AI answer engines can quote them directly.
 */
export type Faq = { q: string; a: string; topic: "ordering" | "products" | "dietary" | "visit" };

export const faqs: Faq[] = [
  {
    topic: "products",
    q: "What makes Cookie Heaven cookies gooey in the middle?",
    a: "Each cookie is baked around a chilled ganache or cream core, and we pull it from the oven while the centre is still soft. The edge sets crisp and golden while the middle stays molten. A 10-second warm-up at home brings it back to lava.",
  },
  {
    topic: "products",
    q: "What is a cookie tub?",
    a: "A cookie tub is cookie dough baked deep in an oven-safe tub. You get crisp caramelised edges and a gooey chocolate centre you eat with a spoon. Ours serves two to three people and comes with spoons.",
  },
  {
    topic: "ordering",
    q: "Do you deliver cookies near me?",
    a: "Yes. We deliver warm cookies, cookie tubs and coffee within about 3 miles of our Brooklyn bakery, typically in 30–45 minutes. Delivery is free on orders over $30; otherwise it’s $3.99. You can also order ahead for pickup.",
  },
  {
    topic: "ordering",
    q: "Can I order ahead for pickup?",
    a: "Yes. Add items to your cart, choose “Pickup” at checkout and pick a 30-minute time slot. Your order will be boxed, warm and waiting at the counter. Pickup is always free.",
  },
  {
    topic: "products",
    q: "How do I reheat a molten cookie or cookie tub?",
    a: "Microwave a cookie for about 10 seconds, or a lid-off cookie tub for 30 seconds. In an oven, warm at 180°C / 350°F for 3–5 minutes. The chocolate centre turns molten again without drying the edges.",
  },
  {
    topic: "dietary",
    q: "Do you have nut-free or dairy-free options?",
    a: "Our Molten Classic and Double Dark Lava contain no nuts as ingredients, but everything is baked in a kitchen that handles tree nuts, so we can’t guarantee nut-free. All coffees can be made with oat milk at no extra charge.",
  },
  {
    topic: "products",
    q: "How long do the cookies stay fresh?",
    a: "Molten-centre cookies are best within 2 days at room temperature in their box. Crispy Hazelnut Crunch keeps for 5 days in an airtight tin. Cookie tubs are best eaten within 24 hours.",
  },
  {
    topic: "visit",
    q: "What are your opening hours?",
    a: "We’re open Monday to Wednesday 8am–8pm, Thursday 8am–9pm, Friday 8am–10pm, Saturday 9am–10pm and Sunday 9am–7pm. Cookies come out of the oven in fresh batches every hour.",
  },
];
