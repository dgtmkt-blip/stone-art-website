import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { MaterialDisclaimer } from "@/components/MaterialDisclaimer";
import { PageHero } from "@/components/PageHero";
import { ProductMedia } from "@/components/ProductMedia";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("about-the-product");
const introBody = str(page, "intro_body", "Stoneart veneer is created by carefully separating a fine layer from natural slate and quartz. The result retains the exact colour, grain and texture of the parent stone \u2014 because it is the stone \u2014 while weighing only a fraction of a conventional slab.\n\nThat combination \u2014 the honest character of natural stone with a flexible backing \u2014 is what lets Stoneart clad walls, furniture and curved surfaces that solid stone could never reach.").split(/\n\n+/);

export const metadata: Metadata = {
  title: page.metaTitle || "The Product: Thin, Flexible Stone Veneer",
  description:
    page.metaDescription ||
    "What Stoneart stone veneer is: a thin layer of real stone on a flexible backing, light enough for walls, furniture and curved surfaces.",
  alternates: { canonical: "/about/the-product" },
};

const anatomyLayers = [1, 2, 3].map((n) => ({
  title: str(page, `anatomy_${n}_title`, [
    "Natural Stone Face",
    "Flexible Backing",
    "Substrate Ready",
  ][n - 1]),
  description: str(page, `anatomy_${n}_desc`, [
    "A fine layer of genuine slate or quartz, carrying the stone's true colour and grain.",
    "A backing layer that gives the sheet its bend and its ability to adhere to varied substrates.",
    "Prepared for application to walls, furniture and curved architectural surfaces.",
  ][n - 1]),
}));

export default function TheProductPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "About Us")}
        title={str(page, "hero_heading", "The Product")}
        description={str(page, "hero_subheading", "What Stoneart is, and how a thin slice of genuine stone becomes an architectural surface.")}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About Us", href: "/about" },
          { label: "The Product" },
        ]}
        tone="slate"
        image={str(page, "hero_image", "/images/site/banners/about-the-product.webp")}
      />

      <section className="py-24 md:py-32">
        <Container wide className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
              {str(page, "intro_eyebrow", "What is Stoneart?")}
            </p>
            <h2 className="text-[clamp(28px,4vw,42px)] font-normal leading-tight">
              {str(page, "intro_heading", "A thin slice of genuine stone")}
            </h2>
            {introBody.map((p, i) => (
              <p key={i} className={i === 0 ? "mt-6 text-[16px] leading-relaxed text-stone-600" : "mt-4 text-[16px] leading-relaxed text-stone-600"}>
                {p}
              </p>
            ))}
          </Reveal>
          <Reveal delay={2} className="order-1 lg:order-2">
            <ProductMedia
              src={str(page, "intro_image", "/images/site/about/the-product-sheet-detail.webp")}
              tone="slate"
              alt="Natural stone veneer sheet detail"
              sizes="(min-width: 1024px) 520px, 100vw"
              className="aspect-[4/5] rounded-[var(--radius-sm)]"
            />
          </Reveal>
        </Container>
      </section>

      {/* MATERIAL ANATOMY */}
      <section className="bg-stone-900 py-24 text-stone-50 md:py-32">
        <Container wide>
          <SectionHeading
            eyebrow={str(page, "anatomy_eyebrow", "Material Anatomy")}
            title={str(page, "anatomy_heading", "How a sheet is built")}
            dark
            align="center"
            className="mb-16"
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {anatomyLayers.map((layer, i) => (
              <Reveal key={layer.title} delay={((i % 4) + 1) as 1 | 2 | 3 | 4} className="border border-stone-700 p-8">
                <span className="font-display text-[34px] text-ember-light">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-[18px] font-medium">{layer.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-stone-400">{layer.description}</p>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 max-w-xl text-[13px] text-stone-500">
            {str(page, "anatomy_note", "Simplified representation for illustration. A detailed construction diagram will replace this once approved by Stoneart.")}
          </p>
        </Container>
      </section>

      {/* SURFACE CHARACTER + FLEXIBILITY */}
      <section className="py-24 md:py-32">
        <Container wide className="grid grid-cols-1 gap-14 lg:grid-cols-2">
          <Reveal>
            <ProductMedia
              src={str(page, "sc_image", "/images/site/about/the-product-surface-character.webp")}
              tone="copper"
              alt={str(page, "sc_image_alt", "Natural stone veneer showing surface character")}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] rounded-[var(--radius-sm)]"
            />
            <h3 className="mt-6 font-display text-[22px] text-stone-900">
              {str(page, "sc_title", "Surface Character")}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
              {str(page, "sc_description", "Because each sheet is genuine stone, colour and grain vary naturally from sheet to sheet \u2014 a quality treated as a feature, not an inconsistency.")}
            </p>
          </Reveal>
          <Reveal delay={2}>
            <ProductMedia
              src={str(page, "fl_image", "/images/site/about/the-product-flexibility.webp")}
              tone="clay"
              alt={str(page, "fl_image_alt", "Natural stone veneer applied to a curved surface")}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] rounded-[var(--radius-sm)]"
            />
            <h3 className="mt-6 font-display text-[22px] text-stone-900">
              {str(page, "fl_title", "Flexibility")}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
              {str(page, "fl_description", "The flexible backing allows sheets to bend around columns, curved furniture edges and detailing that solid stone slab cannot follow.")}
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="pb-24">
        <Container wide className="max-w-2xl">
          <MaterialDisclaimer />
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Specify With Confidence")}
        title={str(page, "cta_heading", "Need the technical detail?")}
        tone="graphite"
        actions={[{ label: str(page, "cta_label", "View Technical Data"), href: str(page, "cta_href", "/about/technical-data") }]}
      />
    </>
  );
}
