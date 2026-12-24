import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { PageHero } from "@/components/PageHero";
import { ProductMedia } from "@/components/ProductMedia";
import { Reveal } from "@/components/Reveal";
import type { StoneTone } from "@/lib/types";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("manufacturing");

export const metadata: Metadata = {
  title: page.metaTitle || "How Stone Veneer Sheets Are Made",
  description:
    page.metaDescription ||
    "How Stoneart turns real stone into thin, flexible veneer sheets, from raw stone through backing and finishing.",
  alternates: { canonical: "/manufacturing" },
};

const DEFAULT_STAGES: { title: string; description: string; tone: StoneTone; image: string; alt: string }[] = [
  { title: "Material Sourcing",   description: "Natural Stone begins with selected slate and quartz; Poly Stone begins with engineered mineral compounds.", tone: "slate",    image: "/images/site/manufacturing/1-material-sourcing.webp",    alt: "Material Sourcing \u2014 Stoneart manufacturing" },
  { title: "Surface Preparation", description: "Raw material is prepared and evaluated for colour, grain and structural consistency.",                     tone: "sand",     image: "/images/site/manufacturing/2-surface-preparation.webp",  alt: "Surface Preparation \u2014 Stoneart manufacturing" },
  { title: "Backing & Processing",description: "A flexible backing is bonded to the stone face, giving the sheet its bend and workability.",              tone: "graphite", image: "/images/site/manufacturing/3-backing-processing.webp",   alt: "Backing & Processing \u2014 Stoneart manufacturing" },
  { title: "Quality Inspection",  description: "Sheets are checked for consistency before moving to finishing.",                                          tone: "silver",   image: "/images/site/manufacturing/4-quality-inspection.webp",   alt: "Quality Inspection \u2014 Stoneart manufacturing" },
  { title: "Finishing",           description: "Sheets are trimmed and finished to standard format ahead of packing.",                                    tone: "clay",     image: "/images/site/manufacturing/5-finishing.webp",            alt: "Finishing \u2014 Stoneart manufacturing" },
  { title: "Packing Preparation", description: "Finished sheets are prepared for protective packing \u2014 see the Packing page for detail.",             tone: "charcoal", image: "/images/site/manufacturing/6-packing-preparation.webp",  alt: "Packing Preparation \u2014 Stoneart manufacturing" },
];
const stages = DEFAULT_STAGES.map((s, i) => {
  const n = i + 1;
  return {
    title:       str(page, `stage_${n}_title`,       s.title),
    description: str(page, `stage_${n}_description`, s.description),
    image:       str(page, `stage_${n}_image`,       s.image),
    alt:         str(page, `stage_${n}_image_alt`,   s.alt),
    tone:        s.tone,
  };
});

export default function ManufacturingPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Manufacturing")}
        title={str(page, "hero_heading", "From Stone to Surface")}
        description={str(page, "hero_subheading", "An overview of how Stoneart sheets are made \u2014 from raw material to a finished architectural product.")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Manufacturing" }]}
        tone="graphite"
        image={str(page, "hero_image", "/images/site/banners/manufacturing.webp")}
      />

      <section className="py-6 md:py-10">
        <Container wide className="max-w-2xl pt-10">
          <p className="text-[13px] leading-relaxed text-stone-500">
            {str(page, "intro_note", "The stages below describe the general manufacturing sequence at a development-content level. Process-specific detail will be reviewed and confirmed with Panelart Decor before this page is finalised.")}
          </p>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container wide>
          <div className="grid grid-cols-1 gap-14 md:grid-cols-2">
            {stages.map((stage, i) => (
              <Reveal key={i} delay={((i % 4) + 1) as 1 | 2 | 3 | 4} className="flex gap-6">
                <ProductMedia
                  src={stage.image}
                  tone={stage.tone}
                  alt={stage.alt}
                  sizes="(min-width: 640px) 160px, 128px"
                  className="aspect-square w-32 shrink-0 overflow-hidden rounded-[var(--radius-sm)] sm:w-40"
                />
                <div>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember">
                    Stage {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-display text-[20px] text-stone-900">{stage.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-stone-600">{stage.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Next")}
        title={str(page, "cta_heading", "See how sheets are packed and installed")}
        tone="clay"
        actions={[
          { label: str(page, "cta_1_label", "Packing"),      href: str(page, "cta_1_href", "/packing"),      variant: "outline-light" },
          { label: str(page, "cta_2_label", "Installation"), href: str(page, "cta_2_href", "/installation") },
        ]}
      />
    </>
  );
}
