import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { StoneSwatch } from "@/components/StoneSwatch";
import { CATEGORY_META, allProducts } from "@/lib/data/products";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("products-list");

export const metadata: Metadata = {
  title: page.metaTitle || "Natural Stone & Poly Stone Veneer Sheets",
  description: page.metaDescription || `Browse ${allProducts.length} flexible stone veneer sheets from Stoneart: real natural stone 1.5–2 mm thin, plus large-format Poly Stone. Panelart Decor, Kolkata.`,
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Products")}
        title={str(page, "hero_heading", "Two material worlds")}
        description={str(page, "hero_subheading", "Every Stoneart surface belongs to one of two families \u2014 genuine Natural Stone, or engineered Poly Stone.")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Products" }]}
        tone="graphite"
      />
      <section className="py-24 md:py-32">
        <Container wide className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {(Object.entries(CATEGORY_META) as [keyof typeof CATEGORY_META, (typeof CATEGORY_META)[keyof typeof CATEGORY_META]][]).map(
            ([slug, meta]) => {
              const fieldPrefix = slug === "natural-stone" ? "natural" : "poly";
              const label       = str(page, `${fieldPrefix}_card_label`,       meta.label);
              const description = str(page, `${fieldPrefix}_card_description`, meta.description);
              const cta         = str(page, `${fieldPrefix}_card_cta`,         "Explore Collection");
              return (
                <Reveal key={slug}>
                  <Link href={`/products/${slug}`} className="group block">
                    <div className="relative overflow-hidden rounded-[var(--radius-sm)]">
                      <StoneSwatch
                        tone={meta.tone}
                        alt={`${label} collection`}
                        className="aspect-[4/5] transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.05] md:aspect-[16/11]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/10 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-8">
                        <h2 className="font-display text-[28px] text-stone-50">{label}</h2>
                        <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-stone-300">
                          {description}
                        </p>
                        <span className="mt-5 inline-block text-[13px] font-semibold uppercase tracking-[0.1em] text-ember-light">
                          {cta} →
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            }
          )}
        </Container>
      </section>
    </>
  );
}
