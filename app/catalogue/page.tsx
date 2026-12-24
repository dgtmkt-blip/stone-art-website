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

const page = getPage("catalogue");

export const metadata: Metadata = {
  title: page.metaTitle || "Stoneart Product Catalogue \u2014 Download",
  description:
    page.metaDescription ||
    "Download the complete Stoneart natural stone veneer product catalogue \u2014 every colour, finish and sheet size at a glance.",
  alternates: { canonical: "/catalogue" },
};

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Catalogue" },
];

export default function CataloguePage() {
  const files = downloadGroups.catalogue.files;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Download")}
        title={str(page, "hero_heading", "Product Catalogue")}
        description={str(page, "hero_subheading", "The complete Stoneart product reference \u2014 every stone, every finish, every sheet size at a glance.")}
        breadcrumbs={breadcrumbItems}
        tone="slate"
        image={str(page, "hero_image", "")}
      />

      <section className="py-20 md:py-28">
        <Container wide className="max-w-3xl">
          <Reveal>
            <h2 className="font-display text-[26px] text-stone-900">{str(page, "intro_heading", "What\u2019s inside")}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-stone-600" dangerouslySetInnerHTML={{ __html: str(page, "intro_body", "The Stoneart catalogue is the reference specifiers and designers reach for first. It covers every natural stone veneer in the range with colour, finish, backing and sheet-size details, alongside photographs of each stone. Click <strong>View</strong> to open the catalogue in a popup, or <strong>Download</strong> to save a copy for offline use.") }} />
          </Reveal>
        </Container>
      </section>

      <section className="bg-stone-100 py-20 md:py-24">
        <Container wide>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {files.map((f, i) => (
              <Reveal key={f.slug} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                <DownloadCard file={f} eyebrow="Stoneart" source="download:catalogue" compact />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CTASection
        eyebrow={str(page, "cta_eyebrow", "Prefer a Conversation?")}
        title={str(page, "cta_heading", "Want samples or a project-specific brief?")}
        description={str(page, "cta_body", "Our team can send physical samples and specification advice for your project.")}
        tone="slate"
        actions={[{ label: "Contact Us", href: "/contact" }]}
      />
    </>
  );
}
