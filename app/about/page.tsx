import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { PageHero } from "@/components/PageHero";
import { ProductMedia } from "@/components/ProductMedia";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("about");

export const metadata: Metadata = {
  title: page.metaTitle || "About Stoneart by Panelart Decor",
  description:
    page.metaDescription ||
    "The story and material approach behind Stoneart flexible stone veneer, by Panelart Decor, Kolkata.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "About Us")}
        title={str(page, "hero_heading", "Stone, understood as architecture")}
        description={str(page, "hero_subheading", "Stoneart is Panelart Decor\u2019s material philosophy in practice \u2014 real stone, engineered for the way architects actually build.")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
        tone="slate"
        image={str(page, "hero_image", "/images/site/banners/about.webp")}
      />

      <section className="py-24 md:py-32">
        <Container wide className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <ProductMedia
              src={str(page, "intro_image", "/images/site/about/about-landing.webp")}
              tone="limestone"
              alt="Stoneart natural stone veneer surface"
              sizes="(min-width: 1024px) 520px, 100vw"
              className="aspect-[4/5] rounded-[var(--radius-sm)]"
            />
          </Reveal>
          <Reveal delay={2}>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
              {str(page, "intro_eyebrow", "Material Philosophy")}
            </p>
            <h2 className="text-[clamp(28px,4vw,42px)] font-normal leading-tight">
              {str(page, "intro_heading", "Material honesty, at architectural scale")}
            </h2>
            <p className="mt-6 text-[16px] leading-relaxed text-stone-600">
              {str(page, "intro_body", "Panelart Decor built Stoneart around a simple idea: real stone should be usable wherever a designer needs it, not only where a solid slab can go. By separating a fine layer of genuine slate and quartz and bonding it to a flexible backing, Stoneart keeps the authentic character of stone \u2014 its grain, its colour variation, its weight of presence \u2014 while opening it up to curved surfaces, furniture and large-format architectural applications.")}
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-100 py-24 md:py-32">
        <Container wide>
          <SectionHeading
            eyebrow={str(page, "explore_eyebrow", "Explore Further")}
            title={str(page, "explore_heading", "Understand Stoneart in depth")}
            align="center"
            className="mb-14"
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <AboutLink
              href={str(page, "explore_card_1_href", "/about/the-product")}
              title={str(page, "explore_card_1_title", "The Product")}
              description={str(page, "explore_card_1_description", "What Stoneart is and how it\u2019s constructed.")}
            />
            <AboutLink
              href={str(page, "explore_card_2_href", "/about/why-stoneart")}
              title={str(page, "explore_card_2_title", "Why Stoneart")}
              description={str(page, "explore_card_2_description", "The architectural case for choosing Stoneart.")}
            />
            <AboutLink
              href={str(page, "explore_card_3_href", "/about/technical-data")}
              title={str(page, "explore_card_3_title", "Technical Data")}
              description={str(page, "explore_card_3_description", "Sheet sizes, specifications and downloads.")}
            />
          </div>
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Talk to Us")}
        title={str(page, "cta_heading", "Have a project in mind?")}
        description={str(page, "cta_body", "Our team can help you choose the right Stoneart surface for your next project.")}
        tone="clay"
        actions={[{ label: str(page, "cta_label", "Contact Us"), href: str(page, "cta_href", "/contact") }]}
      />
    </>
  );
}

function AboutLink({ href, title, description }: { href: string; title: string; description: string }) {
  return (
    <Reveal>
      <Link
        href={href}
        className="group block border border-stone-300 bg-stone-50 p-8 transition-colors hover:border-stone-900"
      >
        <h3 className="font-display text-[22px] text-stone-900">{title}</h3>
        <p className="mt-2 text-[14px] leading-relaxed text-stone-600">{description}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-medium text-ember">
          Read more
          <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
        </span>
      </Link>
    </Reveal>
  );
}
