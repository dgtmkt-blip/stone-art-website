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

const ISSUERS: Record<string, string> = {
  "ce-certificate": "European Conformity",
  "fire-test-report": "Independent Fire Test Laboratory",
  "veneer-sheet-test-report": "Independent Materials Test Laboratory",
  "voc-emission-report": "Independent Environmental Test Laboratory",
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
            <h2 className="font-display text-[26px] text-stone-900">What these documents show</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-stone-600">
              Specifiers, architects and clients often ask for third-party documentation before
              approving a material. Stoneart publishes the certifications and test reports issued
              to Panelart Decor Pvt Ltd below. Each document is optimised for fast on-screen
              viewing. Click <strong>View</strong> to open the PDF in a popup, or
              <strong> Download</strong> to save a copy after a short form.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-100 py-20 md:py-24">
        <Container wide>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {files.map((f, i) => (
              <Reveal key={f.slug} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                <DownloadCard
                  file={f}
                  eyebrow={ISSUERS[f.slug]}
                  source="download:certification"
                  compact
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CTASection
        eyebrow="Need Something Specific?"
        title="Looking for additional documentation?"
        description="Request additional test reports, material declarations or specifier samples for your project."
        tone="slate"
        actions={[{ label: "Contact Us", href: "/contact" }]}
      />
    </>
  );
}
