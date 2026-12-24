import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { JsonLd } from "@/components/JsonLd";
import { MaterialDisclaimer } from "@/components/MaterialDisclaimer";
import { PageHero } from "@/components/PageHero";
import { ProductCatalogue } from "@/components/ProductCatalogue";
import { Reveal } from "@/components/Reveal";
import { CATEGORY_META, getProductsByCategory } from "@/lib/data/products";
import { getPage, str } from "@/lib/data/pages";
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from "@/lib/structured-data";
import type { ProductCategorySlug } from "@/lib/types";

const CATEGORY_INTRO: Record<ProductCategorySlug, { intro: string[]; faqs: { question: string; answer: string }[] }> = {
  "natural-stone": {
    intro: [
      "Natural stone veneer is real stone — slate, quartzite, sandstone, limestone and marble — split or sawn down to a 1.5 – 2 mm layer and bonded to a flexible backing. The result is a thin, workable sheet that carries the full grain, colour and texture of the original stone, while weighing a fraction of a solid slab and bending to curved substrates.",
      "Stoneart manufactures natural stone veneer at its Kolkata facility and ships to architects, specifiers, distributors and project buyers across India and worldwide. Standard sheets come in 610 × 1220 mm and 1220 × 2440 mm formats; custom cut-to-size is available for project orders. Finishes range from natural cleft to honed, polished and brushed.",
      "Use the collection below to shortlist by colour family, finish and stone type. For project quotes, export enquiries or trade terms, start with a request on our contact page.",
    ],
    faqs: [
      {
        question: "What is natural stone veneer made of?",
        answer:
          "Genuine natural stone — slate, quartzite, sandstone, limestone or marble — split or sawn to a 1.5 – 2 mm layer and bonded to a flexible backing. It is real stone, not a printed or cast surface.",
      },
      {
        question: "What sheet sizes are available?",
        answer:
          "Standard formats are 610 × 1220 mm and 1220 × 2440 mm. Custom cut-to-size sheets are available for project orders above the production minimum.",
      },
      {
        question: "Can natural stone veneer be used outdoors?",
        answer:
          "Specific finishes and backings are rated for exterior use, including facade cladding. We recommend specifying an exterior-rated backing and sealer for any outdoor application — see our installation guide or ask us to recommend by stone.",
      },
      {
        question: "Does Stoneart export natural stone veneer from India?",
        answer:
          "Yes. We manufacture in Kolkata and export to the United States, United Kingdom, UAE, Saudi Arabia, Australia, Singapore and other markets. See our exporter page for HS codes, Incoterms and lead times.",
      },
    ],
  },
  "poly-stone": {
    intro: [
      "Poly Stone is an engineered wall-cladding sheet with a natural-stone texture, produced in large 1220 × 2440 mm formats at 3 – 4 mm thickness. It is built for scale — feature walls, lobby cladding, facade and furniture — where the look of stone is required but a larger-format, dimensionally consistent sheet makes the install easier.",
      "Where natural stone veneer celebrates variation, Poly Stone delivers the opposite: consistent colour, consistent texture, consistent sheet-to-sheet appearance. That makes it the right choice when a specifier needs a predictable surface across a large area, or when a project calls for a colour or finish that natural stone cannot reliably supply.",
      "Stoneart manufactures Poly Stone in Kolkata and ships domestically and worldwide. Browse the collection, and contact us for project pricing, trade terms or export quotes.",
    ],
    faqs: [
      {
        question: "What is Poly Stone cladding?",
        answer:
          "Poly Stone is a flexible wall-cladding sheet engineered with a natural stone texture. Typical thickness is 3 – 4 mm and the standard format is a large 1220 × 2440 mm sheet, suited to feature walls and commercial-scale cladding.",
      },
      {
        question: "How is Poly Stone different from natural stone veneer?",
        answer:
          "Natural stone veneer is real stone bonded to a flexible backing; every sheet varies. Poly Stone is engineered, so colour and texture are consistent sheet to sheet. Pick natural stone for character and specification depth; pick Poly Stone for scale and consistency.",
      },
      {
        question: "Is Poly Stone suitable for exterior cladding?",
        answer:
          "Specific Poly Stone grades are rated for exterior cladding and facade. Share your project brief and exposure and we will recommend the correct grade and sealer.",
      },
      {
        question: "What is the MOQ for a Poly Stone project order?",
        answer:
          "For domestic project orders, a practical MOQ is around 50 – 100 m². For container-load export orders, the MOQ is roughly 300 m² and up. Smaller sample and trial orders are quoted separately.",
      },
    ],
  },
};

function isCategory(value: string): value is ProductCategorySlug {
  return value === "natural-stone" || value === "poly-stone";
}

export function generateStaticParams() {
  return Object.keys(CATEGORY_META).map((category) => ({ category }));
}

export async function generateMetadata(props: PageProps<"/products/[category]">): Promise<Metadata> {
  const { category } = await props.params;
  if (!isCategory(category)) return {};
  const meta = CATEGORY_META[category];
  const page = getPage(`category-${category}`);
  return {
    title: page.metaTitle || meta.seoTitle,
    description: page.metaDescription || meta.description,
    alternates: { canonical: `/products/${category}` },
  };
}

export default async function ProductCategoryPage(props: PageProps<"/products/[category]">) {
  const { category } = await props.params;
  if (!isCategory(category)) notFound();

  const meta = CATEGORY_META[category];
  const copy = CATEGORY_INTRO[category];
  const page = getPage(`category-${category}`);
  const products = getProductsByCategory(category);
  const categoryUrl = `https://panelart.in/products/${category}`;
  const heading = str(page, "hero_heading", meta.label);
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: heading },
  ];

  const faqs = [1, 2, 3, 4]
    .map((n) => ({
      question: str(page, `faq_${n}_q`, copy.faqs[n - 1]?.question || ""),
      answer:   str(page, `faq_${n}_a`, copy.faqs[n - 1]?.answer   || ""),
    }))
    .filter((f) => f.question && f.answer);

  const intros = [1, 2, 3]
    .map((n) => str(page, `intro_para_${n}`, copy.intro[n - 1] || ""))
    .filter(Boolean);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd
        data={itemListJsonLd(
          categoryUrl,
          products.map((p) => ({
            name: `${p.name} ${p.typeLabel}`,
            url: `https://panelart.in/products/${category}/${p.slug}`,
          }))
        )}
      />
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Products")}
        title={heading}
        description={str(page, "hero_subheading", meta.description)}
        breadcrumbs={crumbs}
        tone={meta.tone}
        image={str(page, "hero_image", `/images/site/banners/${category}.webp`)}
      />
      <section className="pt-20 md:pt-24">
        <Container wide className="max-w-4xl">
          <Reveal>
            <div className="space-y-5 text-[16px] leading-relaxed text-stone-600">
              {intros.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>
      <section className="py-20 md:py-28">
        <Container wide>
          <ProductCatalogue products={products} />
          <MaterialDisclaimer className="mt-16 border-t border-stone-200 pt-8" />
        </Container>
      </section>
      <section className="bg-stone-100 py-20 md:py-28">
        <Container wide className="max-w-4xl">
          <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">FAQ</p>
          <h2 className="mb-10 text-[clamp(26px,4vw,38px)] font-normal text-stone-900">
            {heading} — common questions
          </h2>
          <dl className="divide-y divide-stone-200">
            {faqs.map((f) => (
              <Reveal key={f.question}>
                <div className="py-6">
                  <dt className="text-[18px] font-medium text-stone-900">{f.question}</dt>
                  <dd className="mt-3 text-[15px] leading-relaxed text-stone-600">{f.answer}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>
    </>
  );
}
