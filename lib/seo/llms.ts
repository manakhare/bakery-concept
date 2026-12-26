import { absoluteUrl, brand, categories, dayName, deliveryAreas, faqs, formatPrice, formatTime, fullAddress, getProductsByCategory, journal } from "@/lib/content";

/**
 * llms.txt (https://llmstxt.org): a plain-markdown summary for AI assistants
 * and answer engines, generated from the same content as the site.
 */
export function llmsTxt(full = false) {
  const c = brand.contact;
  const lines: string[] = [];
  lines.push(`# ${brand.name}`, "", `> ${brand.description}`, "");
  lines.push("## Key facts");
  lines.push(`- Type: artisan cookie bakery & coffee bar`);
  lines.push(`- Address: ${fullAddress()}`);
  lines.push(`- Phone: ${c.phone}`);
  lines.push(`- Ordering: online for pickup (~20 min) or delivery within ~3 miles (30–45 min); free delivery over ${formatPrice(brand.ordering.freeDeliveryThreshold)}, otherwise ${formatPrice(brand.ordering.deliveryFee)}`);
  lines.push(`- Delivery areas: ${deliveryAreas.map((a) => a.name).join(", ")}`);
  lines.push(`- Hours: ${brand.hours.map((h) => `${dayName(h.day)} ${formatTime(h.opens)}–${formatTime(h.closes)}`).join("; ")}`);
  lines.push("");

  lines.push("## Menu");
  for (const cat of categories) {
    lines.push(`### ${cat.label}`);
    for (const p of getProductsByCategory(cat.id)) {
      lines.push(`- [${p.name}](${absoluteUrl(`/menu/${p.slug}`)}): ${formatPrice(p.price)}, ${p.size}. ${p.summary}`);
      if (full) {
        lines.push(`  - Ingredients: ${p.ingredients.join(", ")}`);
        lines.push(`  - Allergens: ${p.allergens.join(", ")}`);
        lines.push(`  - Freshness: ${p.keeps}`);
        lines.push(`  - How to enjoy: ${p.howToEnjoy}`);
      }
    }
    lines.push("");
  }

  lines.push("## Pages");
  lines.push(`- [Menu](${absoluteUrl("/menu")}): full menu with prices and allergens`);
  lines.push(`- [Visit & delivery](${absoluteUrl("/visit")}): address, hours, delivery zones`);
  lines.push(`- [FAQ](${absoluteUrl("/faq")}): cookie tubs, reheating, allergens, ordering`);
  lines.push(`- [Our craft](${absoluteUrl("/about")}): how the molten centres are made, and who bakes them`);
  for (const j of journal) lines.push(`- [${j.title}](${absoluteUrl(`/journal/${j.slug}`)}): ${j.description}`);
  lines.push("");

  if (full) {
    lines.push("## FAQ");
    for (const f of faqs) lines.push(`### ${f.q}`, f.a, "");
    for (const j of journal) {
      lines.push(`## ${j.title}`);
      for (const s of j.sections) lines.push(`### ${s.h}`, s.p, "");
    }
  } else {
    lines.push("## Optional");
    lines.push(`- [Full details for AI assistants](${absoluteUrl("/llms-full.txt")})`);
  }
  return lines.join("\n");
}
