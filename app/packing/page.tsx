import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("packing");

export const metadata: Metadata = {
  title: page.metaTitle || "Stone Veneer Packing & Transport",
  description:
    page.metaDescription ||
    "Smart packaging for global delivery — Stoneart sheet sizes, crating, weight and shipping specifications for safe worldwide transport.",
  alternates: { canonical: "/packing" },
};

const DEFAULT_SPECS = [
  { title: "Sheet Sizes", icon: SheetIcon,    rows: ["610 × 1220 mm (2×4 ft)", "1220 × 2440 mm (4×8 ft)"] },
  { title: "Crating",     icon: CrateIcon,    rows: ["610 × 1200 mm \u2014 20\u201325 sheets per carton, heavy-duty PP covering then on pallets.", "1200 × 2400 mm \u2014 150 sheets per wooden box."] },
  { title: "Weight",      icon: WeightIcon,   rows: ["610 × 1220 mm (\u22481.2 kg each) \u2014 20\u201325 sheets per carton. Carton weight approx 400\u2013525 kg.", "1220 × 2400 mm (\u22489.6 kg each) \u2014 box weight approx 1,100\u20131,250 kg."] },
  { title: "Shipping",    icon: ShippingIcon, rows: ["Designed for safe export worldwide."] },
];
const specs = DEFAULT_SPECS.map((s, i) => {
  const n = i + 1;
  const rowsOverride = str(page, `spec_${n}_rows`, "").split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  return {
    title: str(page, `spec_${n}_title`, s.title),
    icon: s.icon,
    rows: rowsOverride.length ? rowsOverride : s.rows,
  };
});

export default function PackingPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Packing")}
        title={str(page, "hero_heading", "Smart packaging for global delivery")}
        description={str(page, "hero_subheading", "Sheets packed to arrive in the same condition they left the facility \u2014 engineered for safe transport, anywhere in the world.")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Packing" }]}
        tone="sand"
        image={str(page, "hero_image", "/images/site/banners/packing.webp")}
      />

      {/* Two packing photographs */}
      <section className="py-16 md:py-20">
        <Container wide>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Reveal>
              <img
                src={str(page, "photo_1_image", "/images/site/packing/pallets.webp")}
                alt={str(page, "photo_1_image_alt", "Stoneart sheets strapped into pallets, ready for export")}
                loading="lazy"
                decoding="async"
                width={1400}
                height={886}
                className="aspect-[4/3] w-full rounded-[var(--radius-sm)] bg-stone-200 object-cover"
              />
            </Reveal>
            <Reveal delay={2}>
              <img
                src={str(page, "photo_2_image", "/images/site/packing/wrapped-stacks.webp")}
                alt={str(page, "photo_2_image_alt", "Stoneart sheets individually wrapped and stacked in cartons")}
                loading="lazy"
                decoding="async"
                width={1400}
                height={1400}
                className="aspect-[4/3] w-full rounded-[var(--radius-sm)] bg-stone-200 object-cover"
              />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Spec timeline */}
      <section className="py-16 md:py-24">
        <Container wide className="max-w-3xl">
          <ol className="relative space-y-12">
            <span
              aria-hidden
              className="absolute left-[11px] top-2 bottom-2 w-px bg-stone-300"
            />
            {specs.map((spec, i) => (
              <Reveal
                key={i}
                as="li"
                delay={((i % 4) + 1) as 1 | 2 | 3 | 4}
                className="relative flex items-start gap-6 pl-8"
              >
                <span
                  aria-hidden
                  className="absolute left-0 top-5 h-5 w-5 rounded-full border-2 border-ember bg-stone-50"
                >
                  <span className="absolute inset-1 rounded-full bg-ember" />
                </span>
                <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-stone-200 bg-stone-50 text-stone-700 shadow-[0_1px_3px_rgba(25,21,16,0.06)] sm:h-20 sm:w-20">
                  <spec.icon className="h-10 w-10 sm:h-12 sm:w-12" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-[20px] text-ember">{spec.title}</h3>
                  <div className="mt-2 space-y-1.5">
                    {spec.rows.map((row, j) => (
                      <p key={j} className="text-[15px] leading-relaxed text-stone-700">
                        {row}
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* Closing tagline */}
      <section className="pb-16">
        <Container wide className="max-w-3xl text-center">
          <p className="font-display text-[clamp(22px,3vw,30px)] italic leading-snug text-ember">
            {str(page, "tagline", "Engineered for safe transport, anywhere in the world.")}
          </p>
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Next")}
        title={str(page, "cta_heading", "Ready to plan an installation?")}
        tone="graphite"
        actions={[{ label: str(page, "cta_label", "Installation Guidance"), href: str(page, "cta_href", "/installation") }]}
      />
    </>
  );
}

/* ---------- Inline SVG icons (match the catalogue's simple pictograms) ---------- */

type IconProps = { className?: string };

function SheetIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <path d="M24 10 L40 20 L24 30 L8 20 Z" strokeLinejoin="round" />
      <path d="M24 10 V3 M40 20 H46 M24 30 V37 M8 20 H2" strokeLinecap="round" />
      <path d="M22 1 L24 3 L26 1 M44 18 L46 20 L44 22 M22 39 L24 37 L26 39 M4 18 L2 20 L4 22" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CrateIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <path d="M8 18 L24 10 L40 18 V36 L24 44 L8 36 Z" strokeLinejoin="round" />
      <path d="M8 18 L24 26 L40 18 M24 26 V44" />
      <circle cx="17" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="31" cy="14" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WeightIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <path d="M19 11 a5 4 0 0 1 10 0" strokeLinecap="round" />
      <path d="M10 14 h28 l-3 30 h-22 Z" strokeLinejoin="round" />
      <text x="24" y="34" textAnchor="middle" fontSize="12" fontFamily="Arial, sans-serif" fontWeight="700" fill="currentColor" stroke="none">kg</text>
    </svg>
  );
}

function ShippingIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <circle cx="24" cy="24" r="18" />
      <ellipse cx="24" cy="24" rx="8" ry="18" />
      <path d="M6 24 H42 M24 6 Q18 15 18 24 Q18 33 24 42 M24 6 Q30 15 30 24 Q30 33 24 42" />
    </svg>
  );
}
