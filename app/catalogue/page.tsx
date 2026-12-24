import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CTASection } from "@/components/CTASection";
import { DownloadCard } from "@/components/DownloadCard";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { downloadGroups } from "@/lib/data/downloads";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Stoneart Product Catalogue — Download",
  description:
    "Download the complete Stoneart natural stone veneer product catalogue — every colour, finish and sheet size at a glance.",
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
        eyebrow="Download"
        title="Product Catalogue"
        description="The complete Stoneart product reference — every stone, every finish, every sheet size at a glance."
        breadcrumbs={breadcrumbItems}
        tone="slate"
      />

      <section className="py-20 md:py-28">
        <Container wide className="max-w-3xl">
          <Reveal>
            <h2 className="font-display text-[26px] text-stone-900">What&rsquo;s inside</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-stone-600">
              The Stoneart catalogue is the reference specifiers and designers reach for first.
              It covers every natural stone veneer in the range with colour, finish, backing and
              sheet-size details, alongside photographs of each stone. Click <strong>View</strong>
              to open the catalogue in a popup, or <strong>Download</strong> to save a copy for
              offline use.
            </p>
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
        eyebrow="Prefer a Conversation?"
        title="Want samples or a project-specific brief?"
        description="Our team can send physical samples and specification advice for your project."
        tone="slate"
        actions={[{ label: "Contact Us", href: "/contact" }]}
      />
    </>
  );
}
