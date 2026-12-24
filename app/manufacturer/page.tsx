import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ProductMedia } from "@/components/ProductMedia";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { faqJsonLd } from "@/lib/structured-data";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("manufacturer");

export const metadata: Metadata = {
  title: page.metaTitle ? { absolute: page.metaTitle } : { absolute: "Natural Stone Veneer Manufacturer in India | Stoneart Kolkata" },
  description:
    page.metaDescription ||
    "Stoneart by Panelart Decor \u2014 East India's flexible natural stone veneer manufacturer. In-house cutting, backing, finishing and QC for slate, quartzite, sandstone, marble & Poly Stone sheets.",
  alternates: { canonical: "/manufacturer" },
};

const capabilities = [
  {
    title: "Stone selection",
    body: "Over 20 natural stone collections in slate, quartzite, sandstone, limestone and marble — sourced from quarries across India.",
  },
  {
    title: "Thin-sheet cutting",
    body: "Precision sawing calibrated to 1.5 – 2 mm for natural stone veneer and 3 – 4 mm for Poly Stone, with consistent tolerance sheet to sheet.",
  },
  {
    title: "Backing systems",
    body: "Standard polyester, translucent, fleece and reinforced backings — chosen to match the application (wall, furniture, exterior facade, backlit).",
  },
  {
    title: "Finishing",
    body: "Natural cleft, honed, polished and brushed finishes. Edges can be pre-finished for furniture and cabinetry applications.",
  },
  {
    title: "Custom sizing",
    body: "Standard 610 × 1220 mm and 1220 × 2440 mm sheets — plus cut-to-size for project orders above the production MOQ.",
  },
  {
    title: "Quality control",
    body: "Every sheet is visually graded and dimensionally checked before packing. Third-party inspection welcome.",
  },
];

const faqs = [
  {
    question: "Where is Stoneart manufactured?",
    answer:
      "Stoneart is manufactured by Panelart Decor Pvt Ltd at its own facility in Kolkata, India. Unlike most Indian flexible stone veneer brands — concentrated in Rajasthan and Haryana — Stoneart serves East India, the North-East and export markets directly from the eastern seaboard.",
  },
  {
    question: "Are you an OEM / private-label manufacturer?",
    answer:
      "Yes. Panelart Decor supplies Stoneart branded product and also undertakes white-label and private-label production for distributors and large project clients on request. OEM MOQs and packaging specifications are quoted on enquiry.",
  },
  {
    question: "What is your manufacturing capacity?",
    answer:
      "Capacity varies by product and finish; we can quote an indicative monthly volume once we understand your order cadence and sheet mix. For export orders our typical production slot is 3 – 5 weeks from PO confirmation.",
  },
  {
    question: "Which certifications does the factory hold?",
    answer:
      "Stoneart carries an AIDIMME classification report for fire safety, maintains GSTIN and IEC registration with the Government of India, and operates under formal quality procedures. Specific project certifications (CE, ASTM, BIS) are available on enquiry for applicable product families.",
  },
  {
    question: "Can you develop a new stone finish or size for us?",
    answer:
      "Yes. For project or distributor orders above the minimum development volume we can source a specific quarry batch, trial a non-standard backing or cut a custom sheet size. Development lead times are typically 6 – 10 weeks.",
  },
];

export default function ManufacturerPage() {
  const crumbs = [{ label: "Home", href: "/" }, { label: "Manufacturer" }];
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Manufacturer")}
        title={str(page, "hero_heading", "Natural stone veneer manufacturer \u2014 Kolkata, India")}
        description={str(page, "hero_subheading", "East India's flexible stone veneer factory. In-house cutting, backing, finishing and quality control, for domestic projects and global export.")}
        breadcrumbs={crumbs}
        tone="graphite"
        image={str(page, "hero_image", "/images/site/banners/natural-stone.webp")}
      />

      <section className="py-20 md:py-28">
        <Container wide className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <ProductMedia
              src={str(page, "intro_image", "/images/site/manufacturing/1-material-sourcing.webp")}
              tone="graphite"
              alt="Stoneart manufacturing facility in Kolkata \u2014 natural stone veneer production"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[4/5] rounded-[var(--radius-sm)]"
            />
          </Reveal>
          <Reveal delay={2}>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
              {str(page, "intro_eyebrow", "The factory")}
            </p>
            <h2 className="text-[clamp(28px,4vw,42px)] font-normal leading-tight text-stone-900">
              {str(page, "intro_heading", "East India\u2019s flexible stone veneer manufacturer.")}
            </h2>
            <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-stone-600">
              {str(page, "intro_body", "Stoneart is manufactured by Panelart Decor Pvt Ltd in Kolkata \u2014 a single, integrated facility where raw stone enters as block and leaves as flexible veneer sheets ready for architecture. Cutting, backing, finishing and quality grading all happen in one place, under one team.\n\nMost Indian flexible stone veneer manufacturers are concentrated in Rajasthan and Haryana. Being based in Kolkata gives us a geographic advantage: faster despatch to East and North-East India, direct access to the Kolkata and Haldia ports for sea freight, and relationships with quarries across Jharkhand, Odisha and Rajasthan.\n\nThe result is a product line built end-to-end by us \u2014 not imported, not re-badged \u2014 and a supply chain short enough that project and OEM buyers deal directly with the people who make the sheets.").split(/\n\s*\n/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-100 py-20 md:py-28">
        <Container wide>
          <SectionHeading
            eyebrow="Capabilities"
            title="What we make, in-house"
            description="A single manufacturing partner for the full product spectrum — natural stone veneer, Poly Stone cladding, project cut-to-size and OEM runs."
            className="mb-14"
          />
          <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((c, i) => (
              <Reveal key={c.title} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                <span className="font-display text-[34px] text-ember">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-[19px] font-medium text-stone-900">{c.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-stone-600">{c.body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20 md:py-28">
        <Container wide className="max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Manufacturing & OEM questions" className="mb-10" />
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

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Work With the Factory")}
        title={str(page, "cta_heading", "Specify, distribute or private-label Stoneart")}
        description={str(page, "cta_body", "Project enquiries, distributor applications and OEM / private-label briefs all come to the same team. Tell us what you need to build.")}
        tone="graphite"
        actions={[
          { label: "Start an Enquiry", href: "/contact" },
          { label: "See Manufacturing", href: "/manufacturing", variant: "outline-light" },
        ]}
      />
    </>
  );
}
