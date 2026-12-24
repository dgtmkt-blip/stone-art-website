import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductMedia } from "@/components/ProductMedia";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { ResponsiveBanner } from "@/components/ResponsiveBanner";
import { SectionHeading } from "@/components/SectionHeading";
import { StoneSwatch } from "@/components/StoneSwatch";
import { getFeaturedProducts } from "@/lib/data/products";
import { projects } from "@/lib/data/projects";
import { siteSettings } from "@/lib/data/site-settings";
import { getPage, str, arr } from "@/lib/data/pages";

const page = getPage("home");

export const metadata: Metadata = {
  title: {
    absolute:
      page.metaTitle ||
      "Natural Stone Veneer Manufacturer & Exporter from India | Stoneart",
  },
  description:
    page.metaDescription ||
    "East India's flexible natural stone veneer manufacturer & exporter — Kolkata. Slate, quartzite, sandstone, marble & Poly Stone cladding sheets, shipped worldwide.",
  alternates: { canonical: "/" },
};

const applicationStories: {
  title: string;
  tone: "slate" | "clay" | "charcoal" | "sand" | "silver";
  image: string;
  alt: string;
}[] = [
  { title: "Feature Walls", tone: "slate", image: "/images/site/home/mosaic-feature-walls.webp", alt: "Bedroom with a warm stone-clad feature wall" },
  { title: "Hospitality Interiors", tone: "clay", image: "/images/site/home/mosaic-hospitality.webp", alt: "Restaurant dining area with a stone feature wall" },
  { title: "Curved Surfaces", tone: "silver", image: "/images/site/home/mosaic-curved-surfaces.webp", alt: "Curved building facade clad in dark stone veneer" },
  { title: "Living Room", tone: "sand", image: "/images/site/home/mosaic-living-room.webp", alt: "Living room with a veined travertine-look stone wall" },
  { title: "Commercial Spaces", tone: "charcoal", image: "/images/site/home/mosaic-commercial.webp", alt: "Office reception desk in front of a grey stone wall" },
];

export default function HomePage() {
  const featured = getFeaturedProducts(6);
  const featuredProjects = projects.slice(0, 4);

  const whyFeatures = arr<{ title: string; description: string }>(page, "why_features");

  return (
    <>
      {/* 01 — HERO */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-stone-900 text-stone-50">
        <ResponsiveBanner
          src={str(page, "hero_image", "/images/site/home/hero.webp")}
          alt={str(page, "hero_image_alt", "Living room with a warm stone veneer feature wall")}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/80 via-stone-950/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-transparent to-stone-950/35" />
        <Container wide className="relative pb-24 pt-48 md:pb-32">
          <Reveal>
            <p className="mb-5 text-[12px] font-semibold uppercase tracking-[0.28em] text-ember-light">
              {str(page, "hero_eyebrow", "Panelart Decor · Kolkata, India · Exporting worldwide")}
            </p>
            <h1 className="max-w-3xl text-[clamp(44px,7.5vw,104px)] font-normal leading-[0.98]">
              {str(page, "hero_heading", "Natural Stone Veneer, Reimagined.")}
            </h1>
            <p className="mt-6 max-w-xl text-[15px] font-medium uppercase tracking-[0.15em] text-ember-light">
              {str(page, "hero_tagline", "East India\u2019s flexible stone veneer manufacturer & exporter")}
            </p>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-stone-300">
              {str(page, "hero_subheading",
                "Stoneart brings genuine natural stone veneer and engineered Poly Stone surfaces to architecture — thin, flexible sheets of slate, quartzite, sandstone and marble, manufactured in Kolkata and shipped to architects, specifiers and distributors worldwide.")}
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button href={str(page, "cta_highlight_href", "/contact")} variant="highlight">
                {str(page, "cta_highlight_label", "Enquire Now")}
              </Button>
              <Button href={str(page, "cta_primary_href", "/products")}>
                {str(page, "cta_primary_label", "Explore Products")}
              </Button>
              <Button href={str(page, "cta_secondary_href", "/exporter")} variant="outline-light">
                {str(page, "cta_secondary_label", "Export Enquiry")}
              </Button>
            </div>
          </Reveal>
        </Container>
        <div
          aria-hidden
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
        >
          <span className="text-[11px] uppercase tracking-[0.2em] text-stone-400">Scroll</span>
          <span className="h-10 w-px animate-pulse bg-stone-400/60" />
        </div>
      </section>

      {/* 02 — MATERIAL INTRODUCTION */}
      <section className="py-24 md:py-32">
        <Container wide className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <ProductMedia
              src={str(page, "intro_image", "/images/site/home/nature-surface.webp")}
              tone="limestone"
              alt={str(page, "intro_image_alt", "Natural stone wall with warm veining beside a softly lit staircase")}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[4/5] rounded-[var(--radius-sm)]"
            />
          </Reveal>
          <Reveal delay={2}>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
              {str(page, "intro_eyebrow", "About Stoneart")}
            </p>
            <h2 className="text-[clamp(30px,4.5vw,48px)] font-normal leading-tight">
              {str(page, "intro_heading_line_1", "Nature\u2019s surface.")}
              <br />
              {str(page, "intro_heading_line_2", "Engineered for possibility.")}
            </h2>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-stone-600">
              {str(page, "intro_body",
                "Stoneart takes the character of real stone and re-engineers it into a thin, workable format — giving architects and designers the freedom to specify genuine material on surfaces conventional stone could never reach.")}
            </p>
            <Button href={str(page, "intro_link_href", "/about/the-product")} variant="text" className="mt-7 inline-flex">
              {str(page, "intro_link_label", "Learn about the product")}
            </Button>
          </Reveal>
        </Container>
      </section>

      {/* 03 — TWO PRODUCT WORLDS */}
      <section className="pb-24 md:pb-32">
        <Container wide>
          <SectionHeading
            eyebrow={str(page, "worlds_eyebrow", "Our Range")}
            title={str(page, "worlds_heading", "Two material worlds")}
            className="mb-12"
          />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ProductWorldCard
              href={str(page, "world_1_href", "/products/natural-stone")}
              tone="clay"
              image={str(page, "world_1_image", "/images/site/home/natural-stone-world.webp")}
              imageAlt="Bathroom with a natural stone veneer wall"
              title={str(page, "world_1_title", "Natural Stone")}
              description={str(page, "world_1_description",
                "Real slate, quartzite, sandstone and marble veneer, 1.5–2 mm thin and flexible, with authentic texture and grain.")}
            />
            <ProductWorldCard
              href={str(page, "world_2_href", "/products/poly-stone")}
              tone="graphite"
              image={str(page, "world_2_image", "/images/site/home/poly-stone-world.webp")}
              imageAlt="Executive office with a large-format poly stone wall"
              title={str(page, "world_2_title", "Poly Stone")}
              description={str(page, "world_2_description",
                "Large-format Poly Stone sheets with natural stone textures, made for wall cladding and decorative panels.")}
            />
          </div>
        </Container>
      </section>

      {/* 04 — WHY STONEART */}
      <section className="bg-stone-900 py-24 text-stone-50 md:py-32">
        <Container wide>
          <SectionHeading
            eyebrow={str(page, "why_eyebrow", "Why Stoneart")}
            title={str(page, "why_heading", "Engineered by nature, refined by design")}
            dark
            align="center"
            className="mb-16"
          />
          <div className="grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {whyFeatures.map((f, i) => (
              <Reveal key={`${f.title}-${i}`} delay={((i % 4) + 1) as 1 | 2 | 3 | 4} className="text-center sm:text-left">
                <span className="font-display text-[38px] text-ember-light">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[19px] font-medium">{f.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-stone-400">{f.description}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 05 — APPLICATION / ARCHITECTURAL STORY */}
      <section className="py-24 md:py-32">
        <Container wide>
          <SectionHeading
            eyebrow={str(page, "applications_eyebrow", "Where It Works")}
            title={str(page, "applications_heading", "An architectural material, not a finish")}
            description={str(page, "applications_description", "From feature walls to furniture, Stoneart surfaces move across scales and contexts.")}
            className="mb-12"
          />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2">
            {applicationStories.map((story, i) => (
              <Reveal
                key={story.title}
                delay={((i % 4) + 1) as 1 | 2 | 3 | 4}
                className={`relative overflow-hidden rounded-[var(--radius-sm)] ${
                  i === 0 ? "col-span-2 row-span-2" : "col-span-1"
                }`}
              >
                <ProductMedia
                  src={story.image}
                  tone={story.tone}
                  alt={story.alt}
                  sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  className="aspect-square h-full"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-stone-950/65 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 text-[14px] font-medium uppercase tracking-[0.05em] text-stone-50 drop-shadow">
                  {story.title}
                </span>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 06 — MANUFACTURING STORY */}
      <section className="relative overflow-hidden bg-stone-900 py-28 text-stone-50">
        <StoneSwatch tone="graphite" alt="" className="absolute inset-0 opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-900/80 to-stone-900/50" />
        <Container wide className="relative max-w-xl">
          <Reveal>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember-light">
              {str(page, "manufacturing_eyebrow", "Manufacturing")}
            </p>
            <h2 className="text-[clamp(30px,4.5vw,48px)] font-normal">
              {str(page, "manufacturing_heading", "From Stone to Surface")}
            </h2>
            <p className="mt-5 text-[16px] leading-relaxed text-stone-300">
              {str(page, "manufacturing_body",
                "Every Stoneart sheet moves through sourcing, preparation, backing and finishing before it reaches a project — a process built around preserving what makes stone worth specifying in the first place.")}
            </p>
            <Button href={str(page, "manufacturing_cta_href", "/manufacturing")} variant="outline-light" className="mt-8 inline-flex">
              {str(page, "manufacturing_cta_label", "Discover Manufacturing")}
            </Button>
          </Reveal>
        </Container>
      </section>

      {/* 07 — FEATURED PRODUCTS */}
      <section className="py-24 md:py-32">
        <Container wide>
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="The Collection" title="Featured surfaces" />
            <Button href="/products/natural-stone" variant="secondary">View All Products</Button>
          </div>
          <ProductGrid products={featured} />
        </Container>
      </section>

      {/* 08 — PROJECTS */}
      <section className="bg-stone-100 py-24 md:py-32">
        <Container wide>
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Our Work" title="Projects" />
            <Button href="/projects" variant="secondary">Explore Projects</Button>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProjects.map((project, i) => (
              <div key={project.id} className={i === 0 ? "sm:col-span-2 lg:col-span-2" : ""}>
                <ProjectCard project={project} size={i === 0 ? "lg" : "md"} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 09 — TECHNICAL / PROFESSIONAL CTA */}
      <CTASection
        eyebrow="For Architects & Specifiers"
        title="Designed to inspire. Documented to specify."
        description="Sheet sizes, technical overviews and downloadable documentation for professional specification."
        tone="slate"
        actions={[
          { label: "Technical Data", href: "/about/technical-data", variant: "outline-light" },
          { label: "Download Technical Data Sheet", href: "/about/technical-data#downloads" },
        ]}
      />

      {/* 10 — CONTACT CTA */}
      <section className="py-28">
        <Container wide className="max-w-2xl text-center">
          <Reveal>
            <h2 className="text-[clamp(30px,4.5vw,48px)] font-normal text-stone-900">
              {str(page, "final_cta_heading", "Let\u2019s build something remarkable.")}
            </h2>
            <p className="mt-5 text-[16px] leading-relaxed text-stone-600">
              {str(page, "final_cta_body", "Tell us about your project and our team will help you choose the right surface.")}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Button href={str(page, "final_cta_primary_href", "/contact")}>
                {str(page, "final_cta_primary_label", "Contact Us")}
              </Button>
              <Button href={`tel:${siteSettings.contact.phones[0].replace(/\s+/g, "")}`} variant="secondary">
                {str(page, "final_cta_secondary_label", "Call Us")}
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

function ProductWorldCard({
  href,
  tone,
  image,
  imageAlt,
  title,
  description,
}: {
  href: string;
  tone: "clay" | "graphite";
  image: string;
  imageAlt: string;
  title: string;
  description: string;
}) {
  return (
    <Reveal>
      <Link href={href} className="group block">
        <div className="relative overflow-hidden rounded-[var(--radius-sm)]">
          <ProductMedia
            src={image}
            tone={tone}
            alt={imageAlt}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-[4/5] transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.05] md:aspect-[16/11]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8">
            <h3 className="font-display text-[30px] text-stone-50">{title}</h3>
            <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-stone-300">{description}</p>
            <span className="mt-5 inline-block text-[13px] font-semibold uppercase tracking-[0.1em] text-ember-light">
              Explore Collection →
            </span>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}
