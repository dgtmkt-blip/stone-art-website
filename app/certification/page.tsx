import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { DownloadCard } from "@/components/DownloadCard";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { downloadGroups } from "@/lib/data/downloads";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("certification");

export const metadata: Metadata = {
  title: page.metaTitle || "Stoneart Certifications & Test Reports",
  description:
    page.metaDescription ||
    "CE marking, fire safety, material test and VOC emission reports for Stoneart flexible stone veneer. Download the certificates issued to Panelart Decor Pvt Ltd.",
  alternates: { canonical: "/certification" },
};

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Certification" },
];

// Slug → DB field key used for the eyebrow override. Keeps the 4 known cards
// mappable to admin fields; a brand-new card the user adds in Downloads just
// shows no eyebrow until a slug is wired in here.
const EYEBROW_FIELD: Record<string, string> = {
  "ce-certificate":           "eyebrow_ce",
  "fire-test-report":         "eyebrow_fire",
  "veneer-sheet-test-report": "eyebrow_veneer_material",
  "voc-emission-report":      "eyebrow_voc",
};
const EYEBROW_DEFAULT: Record<string, string> = {
  "ce-certificate":           "European Conformity",
  "fire-test-report":         "Independent Fire Test Laboratory",
  "veneer-sheet-test-report": "Independent Materials Test Laboratory",
  "voc-emission-report":      "Independent Environmental Test Laboratory",
};

export default function CertificationPage() {
  const files = downloadGroups.certification.files;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "About Product")}
        title={str(page, "hero_heading", "Certifications & Test Reports")}
        description={str(page, "hero_subheading", "Independent certifications and laboratory test reports documenting the material, safety and environmental performance of Stoneart stone veneer.")}
        breadcrumbs={breadcrumbItems}
        tone="charcoal"
        image={str(page, "hero_image", "")}
      />

      <section className="py-20 md:py-28">
        <Container wide className="max-w-3xl">
          <Reveal>
            <h2 className="font-display text-[26px] text-stone-900">
              {str(page, "intro_heading", "What these documents show")}
            </h2>
            <p
              className="mt-4 text-[15px] leading-relaxed text-stone-600"
              dangerouslySetInnerHTML={{
                __html: str(
                  page,
                  "intro_body",
                  "Specifiers, architects and clients often ask for third-party documentation before approving a material. Stoneart publishes the certifications and test reports issued to Panelart Decor Pvt Ltd below. Each document is optimised for fast on-screen viewing. Click <strong>View</strong> to open the PDF in a popup, or <strong>Download</strong> to save a copy after a short form.",
                ),
              }}
            />
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-100 py-20 md:py-24">
        <Container wide>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {files.map((f, i) => {
              const fieldKey = EYEBROW_FIELD[f.slug];
              const eyebrow = fieldKey ? str(page, fieldKey, EYEBROW_DEFAULT[f.slug] || "") : undefined;
              return (
                <Reveal key={f.slug} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                  <DownloadCard
                    file={f}
                    eyebrow={eyebrow}
                    source="download:certification"
                    compact
                  />
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Need Something Specific?")}
        title={str(page, "cta_heading", "Looking for additional documentation?")}
        description={str(page, "cta_body", "Request additional test reports, material declarations or specifier samples for your project.")}
        tone="slate"
        actions={[{ label: str(page, "cta_label", "Contact Us"), href: str(page, "cta_href", "/contact") }]}
      />
    </>
  );
}
