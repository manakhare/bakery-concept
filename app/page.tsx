import { faqs, getFeatured, getProducts, scenes } from "@/lib/content";
import { faqPage, graph, menu } from "@/lib/seo/jsonld";
import { StoryScene } from "@/components/scroll/StoryScene";
import { QuickRow } from "@/components/menu/QuickRow";
import { CraftSection, FaqSection, FinalCta, JsonLd, MenuSection, ReviewsSection, VisitSection } from "@/components/sections/Sections";

export default function Home() {
  const [tub, brk, coffee] = scenes;
  const homeFaqs = faqs.slice(0, 6);
  return (
    <>
      <StoryScene scene={tub} first>
        <QuickRow products={getFeatured()} />
      </StoryScene>
      <StoryScene scene={brk} />
      <StoryScene scene={coffee} />
      <MenuSection products={getProducts()} />
      <ReviewsSection />
      <CraftSection />
      <VisitSection />
      <FaqSection items={homeFaqs} />
      <FinalCta />
      <JsonLd data={graph(menu(), faqPage(homeFaqs))} />
    </>
  );
}
