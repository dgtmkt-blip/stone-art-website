import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { faqJsonLd } from "@/lib/structured-data";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("exporter");

export const metadata: Metadata = {
  title: page.metaTitle ? { absolute: page.metaTitle } : { absolute: "Stone Veneer Exporter from India | Stoneart Kolkata" },
  description:
    page.metaDescription ||
    "Natural & flexible stone veneer exporter from India \u2014 Stoneart manufactures in Kolkata and ships slate, quartzite, sandstone, marble & Poly Stone cladding worldwide. FOB / CIF, HS 6802 / 2515 / 2516.",
  alternates: { canonical: "/exporter" },
};

const markets: { region: string; countries: string[] }[] = [
  { region: "North America", countries: ["United States", "Canada"] },
  { region: "Europe", countries: ["United Kingdom", "Germany", "France", "Netherlands", "Italy"] },
  { region: "Middle East", countries: ["United Arab Emirates", "Saudi Arabia", "Qatar", "Oman"] },
  { region: "Asia-Pacific", countries: ["Singapore", "Australia", "Japan", "Malaysia"] },
  { region: "Africa", countries: ["South Africa", "Kenya", "Nigeria"] },
];

const exportSteps = [
  {
    step: "01",
    title: "Enquiry & sample",
    body: "Share your project brief, surface area and preferred finishes. We ship a sample folder with the shortlisted stones — most markets receive it within 7 – 10 working days.",
  },
  {
    step: "02",
    title: "Quotation",
    body: "Formal FOB Kolkata or CIF destination quote with MOQ, lead time, HS code, packing specification and payment terms. Valid 30 days.",
  },
  {
    step: "03",
    title: "Confirmation & production",
    body: "A 30 – 50% advance against a Proforma Invoice puts your order into production. Typical lead time is 3 – 5 weeks depending on volume and finish.",
  },
  {
    step: "04",
    title: "Quality inspection",
    body: "Every sheet is visually graded before packing. Third-party inspection (SGS, Bureau Veritas, Intertek) is welcomed at buyer's cost.",
  },
  {
    step: "05",
    title: "Crating & despatch",
    body: "Sheets are foam-lined and crated in plywood boxes rated for sea freight. We load into 20ft or 40ft containers at Kolkata Port, Nhava Sheva or Mundra — or consolidate LCL via your forwarder.",
  },
  {
    step: "06",
    title: "Documentation",
    body: "Commercial Invoice, Packing List, Certificate of Origin, Phytosanitary (where required), Fumigation (for wooden crates), and Bill of Lading. We can also provide a Form A / GSP certificate for eligible markets.",
  },
];

const hsCodes = [
  { code: "2515", scope: "Marble, travertine & calcareous monumental stone, rough or cut" },
  { code: "2516", scope: "Granite, sandstone & other monumental stone, rough or cut" },
  { code: "6802", scope: "Worked monumental or building stone — slate, quartzite, sandstone veneer sheets" },
  { code: "6803", scope: "Worked slate and articles of slate — translucent and standard slate veneer" },
  { code: "6810", scope: "Articles of cement, concrete or artificial stone — Poly Stone wall cladding" },
];

const faqs = [
  {
    question: "Do you export natural stone veneer from India?",
    answer:
      "Yes. Stoneart, manufactured by Panelart Decor Pvt Ltd in Kolkata, exports flexible natural stone veneer and Poly Stone cladding sheets to the United States, United Kingdom, UAE, Saudi Arabia, Australia, Singapore and over a dozen other markets. We handle FOB Kolkata and CIF destination terms.",
  },
  {
    question: "What is the Minimum Order Quantity (MOQ) for export orders?",
    answer:
      "MOQ depends on product and finish. For most natural stone veneer sheets the practical MOQ starts at around 300 square metres (roughly one 20ft container). Poly Stone cladding MOQs are similar. Smaller sample or trial orders are quoted case by case.",
  },
  {
    question: "What HS codes apply to flexible stone veneer?",
    answer:
      "Flexible natural stone veneer is generally classified under HS 6802 (worked monumental or building stone), with raw stone components under HS 2515 (marble / limestone) and HS 2516 (granite / sandstone). Slate veneer may also fall under HS 6803. Poly Stone cladding is typically HS 6810. Final classification is determined by your customs broker in the destination country.",
  },
  {
    question: "What is the typical lead time for an export order?",
    answer:
      "Three to five weeks from order confirmation and advance payment, depending on volume, finish and whether backing or custom sizing is required. Sea freight from Kolkata adds roughly 18 – 30 days to Europe or the US East Coast and 12 – 18 days to the Middle East.",
  },
  {
    question: "What payment terms do you offer?",
    answer:
      "30 – 50% advance against a Proforma Invoice, with the balance against the scanned Bill of Lading (BL) copy before original documents are released. Letters of Credit (LC at sight) are accepted for established buyers from approved banks.",
  },
  {
    question: "Can you drop-ship or deliver direct to a project site abroad?",
    answer:
      "We can arrange CIF to any major port and work with your clearing agent for inland delivery. For door-delivery DDP terms we quote on a project-by-project basis with a nominated freight forwarder.",
  },
];

export default function ExporterPage() {
  const crumbs = [{ label: "Home", href: "/" }, { label: "Exporter" }];
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Export")}
        title={str(page, "hero_heading", "Natural stone veneer exporter from India")}
        description={str(page, "hero_subheading", "Flexible stone veneer and Poly Stone cladding, manufactured in Kolkata and shipped worldwide to architects, distributors and project buyers.")}
        breadcrumbs={crumbs}
        tone="slate"
        image={str(page, "hero_image", "/images/site/banners/natural-stone.webp")}
      />

      <section className="py-20 md:py-28">
        <Container wide className="grid grid-cols-1 gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <Reveal>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
              {str(page, "intro_eyebrow", "Why buy from Stoneart")}
            </p>
            <h2 className="text-[clamp(28px,4vw,42px)] font-normal leading-tight text-stone-900">
              {str(page, "intro_heading", "A manufacturer, not a reseller \u2014 direct from Kolkata.")}
            </h2>
            <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-stone-600">
              {str(page, "intro_body", "Panelart Decor Pvt Ltd manufactures Stoneart flexible natural stone veneer at its own facility in Kolkata, India. Every sheet is cut, backed, finished and quality-graded in house \u2014 so when you buy from us you are buying from the factory, not a trading desk.\n\nThe product range covers genuine slate, quartzite, sandstone and marble veneer in 1.5 \u2013 2 mm thickness, plus large-format Poly Stone wall cladding at 3 \u2013 4 mm. Standard sheet sizes are 610 \u00d7 1220 mm and 1220 \u00d7 2440 mm; custom cut-to-size is available for project orders.\n\nAs an India-based manufacturer we offer competitive mill pricing, a broad stone selection, and the documentation and export experience required by serious B2B buyers in the United States, Europe, the Middle East and Asia-Pacific.").split(/\n\s*\n/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={2}>
            <div className="rounded-[var(--radius-sm)] border border-stone-200 bg-stone-50 p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
                Credentials
              </p>
              <ul className="mt-5 divide-y divide-stone-200 text-[14px] leading-relaxed text-stone-700">
                <li className="py-3"><strong className="text-stone-900">GSTIN registered</strong> · Panelart Decor Pvt Ltd</li>
                <li className="py-3"><strong className="text-stone-900">IEC code</strong> · Issued by DGFT, Government of India</li>
                <li className="py-3"><strong className="text-stone-900">AIDIMME fire safety</strong> · Classification report on file</li>
                <li className="py-3"><strong className="text-stone-900">In-house manufacturing</strong> · Cutting, backing, finishing, QC</li>
                <li className="py-3"><strong className="text-stone-900">Export packing</strong> · Sea-freight-rated plywood crates</li>
                <li className="py-3"><strong className="text-stone-900">Payment</strong> · T/T (30–50% advance) or LC at sight</li>
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-900 py-20 text-stone-50 md:py-28">
        <Container wide>
          <SectionHeading
            eyebrow="Export Process"
            title="From enquiry to container, in six steps"
            description="A transparent process so there are no surprises between PO and port of destination."
            dark
            align="center"
            className="mb-14"
          />
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {exportSteps.map((s, i) => (
              <Reveal key={s.step} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                <span className="font-display text-[38px] text-ember-light">{s.step}</span>
                <h3 className="mt-3 text-[19px] font-medium">{s.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-stone-400">{s.body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20 md:py-28">
        <Container wide>
          <SectionHeading
            eyebrow="Markets Served"
            title="Shipping stone veneer worldwide"
            description="From Kolkata Port, Nhava Sheva (JNPT) or Mundra — sea freight to every major destination region."
            className="mb-12"
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {markets.map((m) => (
              <Reveal key={m.region}>
                <div className="h-full rounded-[var(--radius-sm)] border border-stone-200 bg-white p-6">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ember">
                    {m.region}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-[14px] text-stone-700">
                    {m.countries.map((c) => (
                      <li key={c}>· {c}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-stone-100 py-20 md:py-28">
        <Container wide>
          <SectionHeading
            eyebrow="Customs Classification"
            title="HS codes for flexible stone veneer"
            description="Indicative HS codes used for Stoneart product families. Final classification is decided by your customs broker in the destination country."
            className="mb-10"
          />
          <Reveal>
            <div className="overflow-hidden rounded-[var(--radius-sm)] border border-stone-300 bg-white">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-stone-900 text-stone-50">
                  <tr>
                    <th className="px-6 py-4 font-medium uppercase tracking-[0.1em]">HS Code</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-[0.1em]">Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {hsCodes.map((h) => (
                    <tr key={h.code}>
                      <td className="px-6 py-4 font-display text-[17px] text-stone-900">{h.code}</td>
                      <td className="px-6 py-4 text-stone-700">{h.scope}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="py-20 md:py-28">
        <Container wide className="max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Export buyers ask" className="mb-10" />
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
          <div className="mt-10">
            <Button href="/contact">Request Export Quote</Button>
          </div>
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Start an Enquiry")}
        title={str(page, "cta_heading", "Ready to specify Stoneart for an export project?")}
        description={str(page, "cta_body", "Share your project brief, surface area and destination port. We will come back with a formal FOB or CIF quote and a sample folder.")}
        tone="slate"
        actions={[
          { label: "Request a Quote", href: "/contact" },
          { label: "Download Catalogue", href: "/catalogue", variant: "outline-light" },
        ]}
      />
    </>
  );
}
