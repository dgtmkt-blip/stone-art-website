import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { MaterialDisclaimer } from "@/components/MaterialDisclaimer";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { SpecificationTable } from "@/components/SpecificationTable";
import { CATEGORY_META, naturalStoneProducts, polyStoneProducts } from "@/lib/data/products";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("about-technical-data");

export const metadata: Metadata = {
  title: page.metaTitle || "Stone Veneer Technical Data & Sheet Sizes",
  description:
    page.metaDescription ||
    "Stoneart stone veneer sheet sizes, thickness, backing and technical information for architects, specifiers and contractors.",
  alternates: { canonical: "/about/technical-data" },
};

function distinct(values: (string | undefined)[]): string {
  const unique = Array.from(new Set(values.filter((v): v is string => Boolean(v))));
  return unique.length ? unique.join(" · ") : "—";
}

const DEFAULT_OVERVIEW = [
  { label: "Natural Stone — Sheet Size", value: distinct(naturalStoneProducts.flatMap((p) => p.sheetSizes)) },
  { label: "Natural Stone — Thickness", value: distinct(naturalStoneProducts.map((p) => p.thickness)) },
  { label: "Natural Stone — Backing",   value: distinct(naturalStoneProducts.map((p) => p.backing)) },
  { label: "Poly Stone — Sheet Size",   value: distinct(polyStoneProducts.flatMap((p) => p.sheetSizes)) },
  { label: "Poly Stone — Thickness",    value: distinct(polyStoneProducts.map((p) => p.thickness)) },
  { label: "Poly Stone — Backing",      value: distinct(polyStoneProducts.map((p) => p.backing)) },
];

const overviewRows = DEFAULT_OVERVIEW
  .map((d, i) => {
    const n = i + 1;
    return {
      label: str(page, `ov_${n}_label`, d.label),
      value: str(page, `ov_${n}_value`, d.value),
    };
  })
  .filter((r) => r.label && r.value);

const sizeTiles = [
  {
    title: str(page, "sizes_ns_title", CATEGORY_META["natural-stone"].label),
    lines: str(
      page,
      "sizes_ns_lines",
      Array.from(new Set(naturalStoneProducts.flatMap((p) => p.sheetSizes))).join("\n"),
    ).split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
  },
  {
    title: str(page, "sizes_ps_title", CATEGORY_META["poly-stone"].label),
    lines: str(
      page,
      "sizes_ps_lines",
      Array.from(new Set(polyStoneProducts.flatMap((p) => p.sheetSizes))).join("\n"),
    ).split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
  },
];

const downloads = [1, 2, 3]
  .map((n) => ({
    label: str(page, `dl_${n}_label`, [
      "Natural Stone — Technical Data Sheet",
      "Poly Stone — Technical Data Sheet",
      "Installation Guide",
    ][n - 1]),
    href: str(page, `dl_${n}_href`, "") || undefined,
  }))
  .filter((d) => d.label);

export default function TechnicalDataPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "About Us")}
        title={str(page, "hero_heading", "Technical Data")}
        description={str(page, "hero_subheading", "General specifications for professional specification. Individual product pages carry per-product detail.")}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About Us", href: "/about" },
          { label: "Technical Data" },
        ]}
        tone="graphite"
        image={str(page, "hero_image", "/images/site/banners/about-technical-data.webp")}
      />

      <section className="py-20 md:py-28">
        <Container wide className="max-w-3xl">
          <Reveal>
            <h2 className="font-display text-[26px] text-stone-900">
              {str(page, "overview_heading", "Overview")}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600">
              {str(page, "overview_body", "Figures below summarise the current Stoneart catalogue. Individual products list their own values on their respective product pages.")}
            </p>
            <div className="mt-8">
              <SpecificationTable rows={overviewRows} />
            </div>
          </Reveal>
        </Container>
      </section>

      <section id="sheet-sizes" className="scroll-mt-28 bg-stone-100 py-20 md:py-28">
        <Container wide className="max-w-3xl">
          <h2 className="font-display text-[26px] text-stone-900">
            {str(page, "sizes_heading", "Sheet Sizes")}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {sizeTiles.map((tile, i) => (
              <div key={i} className="border border-stone-300 bg-stone-50 p-6">
                <h3 className="font-display text-[18px] text-stone-900">{tile.title}</h3>
                <ul className="mt-3 space-y-1.5 text-[14px] text-stone-600">
                  {tile.lines.map((size, j) => (
                    <li key={j}>{size}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="downloads" className="scroll-mt-28 py-20 md:py-28">
        <Container wide className="max-w-2xl">
          <h2 className="font-display text-[26px] text-stone-900">
            {str(page, "downloads_heading", "Downloads")}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-stone-600">
            {str(page, "downloads_body", "Documents will be published here once approved. Buttons are disabled rather than linking to a placeholder file.")}
          </p>
          <ul className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
            {downloads.map((d, i) => (
              <li key={i} className="flex items-center justify-between py-4">
                <span className="text-[15px] text-stone-800">{d.label}</span>
                {d.href ? (
                  <a href={d.href} className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ember hover:underline">
                    Download
                  </a>
                ) : (
                  <span className="text-[13px] uppercase tracking-[0.08em] text-stone-400">Coming Soon</span>
                )}
              </li>
            ))}
          </ul>
          <MaterialDisclaimer className="mt-8" />
        </Container>
      </section>
    </>
  );
}
