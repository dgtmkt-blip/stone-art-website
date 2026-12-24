import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { faqJsonLd } from "@/lib/structured-data";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("price");

export const metadata: Metadata = {
  title: page.metaTitle ? { absolute: page.metaTitle } : { absolute: "Stone Veneer Price in India \u2014 Per Sq Ft Guide | Stoneart" },
  description:
    page.metaDescription ||
    "Honest 2026 guide to flexible stone veneer pricing in India \u2014 what drives the per-square-foot price, MOQ, lead times and how to read a quote. Request a quote from Stoneart, Kolkata.",
  alternates: { canonical: "/price" },
};

const priceFactors = [
  {
    factor: "Stone & colour family",
    body: "Rare colours, dramatic veining and larger extraction blocks cost more. Common slates and sandstones sit at the lower end of the sheet price band; translucent and highly figured marbles sit at the top.",
  },
  {
    factor: "Sheet size",
    body: "Standard 610 × 1220 mm sheets price lower per sheet but higher per square foot than 1220 × 2440 mm sheets. For large walls, the bigger format usually works out more economical.",
  },
  {
    factor: "Thickness & backing",
    body: "Natural stone veneer at 1.5 – 2 mm with standard polyester backing is the baseline. Translucent, reinforced or fleece backings add to the sheet price. Poly Stone 3 – 4 mm is priced separately.",
  },
  {
    factor: "Finish",
    body: "Natural cleft is the standard finish and most economical. Honed, polished and brushed finishes add machining cost per square foot.",
  },
  {
    factor: "Order size (MOQ)",
    body: "A trial order of a few sheets pays sample pricing. A project order of 200 – 500 m² moves to trade pricing. A container-load export order (around 1,500 m² and up) attracts the best per-sheet price.",
  },
  {
    factor: "Freight & taxes",
    body: "Domestic India delivery adds freight and 18% GST. Export orders are quoted FOB Kolkata (ex-port) or CIF destination — duties, VAT and local taxes are the buyer's responsibility at destination.",
  },
];

const quoteChecklist = [
  "Product: natural stone veneer or Poly Stone",
  "Preferred stones or colour family (if known)",
  "Sheet size preference (610 × 1220 mm or 1220 × 2440 mm)",
  "Total surface area (in m² or sq ft)",
  "Finish: natural cleft, honed, polished or brushed",
  "Application: wall cladding, facade, furniture, backlit",
  "Delivery location (city for India; port of destination for export)",
  "Target timeline for delivery",
];

const faqs = [
  {
    question: "How much does flexible stone veneer cost in India?",
    answer:
      "The sheet price depends on the stone, size, thickness, backing and finish. Common natural slate veneer sits at the lower end of the band; translucent and high-figure marble veneer sits at the top. Poly Stone cladding is priced separately. We publish price-on-request because stone is a quarry-linked material and honest pricing needs to be tied to a specific order, finish and freight destination.",
  },
  {
    question: "What is the MOQ for a project order?",
    answer:
      "For project orders in India the practical MOQ is typically 50 – 100 m² to make the delivery economical. Sample sheets and small trial orders are available separately. For export orders the MOQ is roughly one 20ft container's worth, around 300 m² and up.",
  },
  {
    question: "Why don't you publish a per-square-foot price list online?",
    answer:
      "Because a published price list on a natural-stone product is almost always misleading. Sheet pricing moves with quarry yield, backing specification, finish and order volume. A public price would either be higher than it needs to be for large orders, or lower than it can be sustained for small ones. A tailored quote protects the buyer.",
  },
  {
    question: "How quickly can I get a quote?",
    answer:
      "Most project quotes go out within 24 – 48 working hours of receiving the brief. Export quotes with FOB or CIF breakdowns take 2 – 3 working days as we check freight rates with our forwarders.",
  },
  {
    question: "Do you offer trade or distributor pricing?",
    answer:
      "Yes. Architects, interior designers, specifiers and resellers are welcome to apply for trade terms. Share your business details and expected annual volume and we will come back with a tier.",
  },
  {
    question: "Are installation costs included in the quote?",
    answer:
      "Supply-only pricing is our default quote. For projects in and around Kolkata we can also quote supply-and-installation through our installer network. For projects elsewhere in India we can recommend a qualified installer but the installation contract is between the buyer and the installer.",
  },
];

export default function PricePage() {
  const crumbs = [{ label: "Home", href: "/" }, { label: "Price" }];
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Pricing")}
        title={str(page, "hero_heading", "Stone veneer price in India \u2014 a buyer's guide")}
        description={str(page, "hero_subheading", "What actually drives the price of flexible stone veneer, how MOQ changes the per-square-foot number, and how to request a quote that reflects your project.")}
        breadcrumbs={crumbs}
        tone="sand"
        image={str(page, "hero_image", "/images/site/banners/poly-stone.webp")}
      />

      <section className="py-20 md:py-28">
        <Container wide className="max-w-4xl">
          <Reveal>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
              {str(page, "intro_eyebrow", "The honest version")}
            </p>
            <h2 className="text-[clamp(28px,4vw,40px)] font-normal leading-tight text-stone-900">
              {str(page, "intro_heading", "Flexible stone veneer is a quarry-linked product. Price moves with the order.")}
            </h2>
            <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-stone-600">
              {str(page, "intro_body", "You will find Indian flexible stone veneer advertised from very low per-square-foot figures on marketplaces \u2014 and that number is almost always a wholesale starting point for a specific stone, size and MOQ, not the price you will actually pay once finish, backing and freight are added. Treat any single number you read online as a conversation opener, not a quotation.\n\nAt Stoneart we quote per project because that is the only pricing that holds. A fair quote reads the whole order: which stone, which size, which finish, how many square metres, where it is going and when. The six factors below are how we build it.").split(/\n\s*\n/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-100 py-20 md:py-28">
        <Container wide>
          <SectionHeading
            eyebrow="Pricing Factors"
            title="Six variables that move the per-square-foot number"
            className="mb-14"
          />
          <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {priceFactors.map((p, i) => (
              <Reveal key={p.factor} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                <span className="font-display text-[34px] text-ember">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-[19px] font-medium text-stone-900">{p.factor}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-stone-600">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20 md:py-28">
        <Container wide className="grid grid-cols-1 gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
              Request a quote
            </p>
            <h2 className="text-[clamp(26px,4vw,38px)] font-normal leading-tight text-stone-900">
              What to include in your enquiry
            </h2>
            <p className="mt-6 text-[16px] leading-relaxed text-stone-600">
              The more of this you can share up front, the faster and more accurate our quote comes
              back. If you are unsure on finish or stone, tell us the application and we will shortlist.
            </p>
            <ul className="mt-6 space-y-2 text-[15px] text-stone-700">
              {quoteChecklist.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden className="mt-2 inline-block h-1 w-4 bg-ember" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={2}>
            <div className="rounded-[var(--radius-sm)] border border-stone-200 bg-stone-50 p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.24em] text-ember">
                Turnaround
              </p>
              <ul className="mt-5 divide-y divide-stone-200 text-[14px] leading-relaxed text-stone-700">
                <li className="py-3"><strong className="text-stone-900">Project quote (India)</strong> · 24 – 48 working hours</li>
                <li className="py-3"><strong className="text-stone-900">Export quote (FOB/CIF)</strong> · 2 – 3 working days</li>
                <li className="py-3"><strong className="text-stone-900">Sample folder</strong> · 7 – 10 working days to most destinations</li>
                <li className="py-3"><strong className="text-stone-900">Production lead time</strong> · 3 – 5 weeks from PO + advance</li>
                <li className="py-3"><strong className="text-stone-900">Validity of a quote</strong> · 30 days</li>
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-100 py-20 md:py-28">
        <Container wide className="max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Price questions buyers ask" className="mb-10" />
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
        eyebrow={str(page, "cta_eyebrow", "Get a Tailored Quote")}
        title={str(page, "cta_heading", "Tell us about your project, we will quote the right stone")}
        description={str(page, "cta_body", "Share the brief \u2014 stone, area, finish, destination \u2014 and we will come back with a quotation that stands up to comparison.")}
        tone="sand"
        actions={[
          { label: "Request a Quote", href: "/contact" },
          { label: "Export Enquiry", href: "/exporter", variant: "outline-light" },
        ]}
      />
    </>
  );
}
