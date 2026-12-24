import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { PageHero } from "@/components/PageHero";
import { ProductMedia } from "@/components/ProductMedia";
import { Reveal } from "@/components/Reveal";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("about-why-stoneart");

export const metadata: Metadata = {
  title: page.metaTitle || "Why Choose Stoneart Stone Veneer",
  description:
    page.metaDescription ||
    "Why architects and designers choose Stoneart: real stone character, light and flexible sheets, easy installation and a wide colour range.",
  alternates: { canonical: "/about/why-stoneart" },
};

const DEFAULT_BENEFITS: { title: string; description: string; image: string; alt: string; tone: "slate" | "clay" | "sand" | "copper" | "graphite" | "silver" }[] = [
  { title: "Genuine Material",          description: "Natural Stone surfaces are authentic slate and quartz \u2014 not a printed or laminated imitation.",         image: "/images/site/about/why-stoneart-1-genuine.webp",      alt: "Genuine Material \u2014 Stoneart",          tone: "slate" },
  { title: "Thin & Flexible",           description: "A format that reaches curves, columns and detailing conventional stone slab cannot follow.",                  image: "/images/site/about/why-stoneart-2-flexible.webp",     alt: "Thin & Flexible \u2014 Stoneart",           tone: "clay" },
  { title: "Lightweight Handling",      description: "Reduced weight simplifies transport, handling and on-site installation.",                                      image: "/images/site/about/why-stoneart-3-lightweight.webp",  alt: "Lightweight Handling \u2014 Stoneart",      tone: "sand" },
  { title: "Design Versatility",        description: "One material family spans feature walls, furniture, facades and hospitality interiors.",                       image: "/images/site/about/why-stoneart-4-versatility.webp",  alt: "Design Versatility \u2014 Stoneart",        tone: "copper" },
  { title: "Specification Consistency", description: "Poly Stone surfaces are engineered for predictable tone across large-scale projects.",                         image: "/images/site/about/why-stoneart-5-consistency.webp",  alt: "Specification Consistency \u2014 Stoneart", tone: "graphite" },
  { title: "Considered Character",      description: "Every finish is developed to read as intentional material choice, not decorative surface.",                    image: "/images/site/about/why-stoneart-6-character.webp",    alt: "Considered Character \u2014 Stoneart",      tone: "silver" },
];
const benefits = DEFAULT_BENEFITS.map((b, i) => {
  const n = i + 1;
  return {
    title:       str(page, `ben_${n}_title`,       b.title),
    description: str(page, `ben_${n}_description`, b.description),
    image:       str(page, `ben_${n}_image`,       b.image),
    alt:         str(page, `ben_${n}_image_alt`,   b.alt),
    tone:        b.tone,
  };
});

export default function WhyStoneartPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "About Us")}
        title={str(page, "hero_heading", "Why Stoneart")}
        description={str(page, "hero_subheading", "An architectural material built around design freedom \u2014 without giving up material honesty.")}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About Us", href: "/about" },
          { label: "Why Stoneart" },
        ]}
        tone="clay"
        image={str(page, "hero_image", "/images/site/banners/about-why-stoneart.webp")}
      />

      <section className="py-24 md:py-32">
        <Container wide className="grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, i) => (
            <Reveal key={`ben-${i}`} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
              <ProductMedia
                src={benefit.image}
                tone={benefit.tone}
                alt={benefit.alt}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] rounded-[var(--radius-sm)]"
              />
              <h3 className="mt-5 font-display text-[20px] text-stone-900">{benefit.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-stone-600">{benefit.description}</p>
            </Reveal>
          ))}
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Ready to Specify?")}
        title={str(page, "cta_heading", "See the full collection")}
        tone="slate"
        actions={[
          { label: str(page, "cta_1_label", "Explore Products"), href: str(page, "cta_1_href", "/products") },
          { label: str(page, "cta_2_label", "Talk to Our Team"), href: str(page, "cta_2_href", "/contact"), variant: "outline-light" },
        ]}
      />
    </>
  );
}
