import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPost, getProduct, journal } from "@/lib/content";
import { article, breadcrumbs, faqPage, graph } from "@/lib/seo/jsonld";
import { Breadcrumbs, JsonLd } from "@/components/sections/Sections";
import { ProductCard } from "@/components/menu/ProductCard";

export function generateStaticParams() {
  return journal.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date, authors: [post.author] },
  };
}

const related = ["gooey-chocolate-cookie-tub", "molten-classic", "brown-sugar-iced-latte"].map(getProduct).filter((p) => !!p);

/** Shared shell + skeleton; the post body (the only slug-specific part) streams in. */
export default function PostPage({ params }: PageProps<"/journal/[slug]">) {
  return (
    <article className="pb-24 pt-28 md:pt-36">
      <div className="container-x max-w-3xl">
        <Suspense fallback={<PostSkeleton />}>
          <PostBody params={params} />
        </Suspense>
      </div>
      <div className="container-x mt-16">
        <h2 className="display text-3xl font-semibold">Try it yourself</h2>
        <div className="product-grid mt-6">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </article>
  );
}

function PostSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading article" className="animate-pulse">
      <div className="h-4 w-56 rounded-full bg-espresso/10" />
      <div className="mt-8 h-3 w-40 rounded-full bg-caramel/30" />
      <div className="mt-4 h-11 w-full rounded-2xl bg-espresso/10 md:h-16" />
      <div className="mt-6 space-y-2.5">
        {[100, 92, 96, 70].map((w) => (
          <div key={w} className="h-5 rounded-full bg-espresso/10" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

async function PostBody({ params }: { params: PageProps<"/journal/[slug]">["params"] }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const path = `/journal/${post.slug}`;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Journal", path: "/journal" }, { name: post.title, path }];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <p className="eyebrow mt-8 text-caramel">
        By {post.author} · <time dateTime={post.date}>{post.date}</time>
      </p>
      <h1 className="display mt-3 text-4xl font-semibold md:text-6xl">{post.title}</h1>
      <p className="mt-5 text-xl leading-relaxed text-espresso/80">{post.description}</p>
      <div className="prose-bakery mt-6">
        {post.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}
      </div>
      <JsonLd
        data={graph(
          article({ title: post.title, description: post.description, date: post.date, author: post.author, path }),
          breadcrumbs(crumbs),
          faqPage(post.sections.map((s) => ({ q: s.h, a: s.p }))),
        )}
      />
    </>
  );
}
