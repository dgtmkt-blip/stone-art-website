import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("privacy");

export const metadata: Metadata = {
  title: page.metaTitle || "Privacy Policy",
  robots: { index: false },
};

const DEFAULT_BODY = `This page is a placeholder. Stoneart / Panelart Decor Pvt Ltd's final privacy policy — covering what information is collected through this site (including the enquiry forms), how it is used and how it is stored — will be published here once approved.

In the meantime, for any question about data submitted through this site, please <a href="/contact" class="text-ember hover:underline">contact us directly</a>.`;

export default function PrivacyPage() {
  const body = str(page, "body", DEFAULT_BODY);
  const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <PageHero
        title={str(page, "hero_heading", "Privacy Policy")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
        tone="limestone"
      />
      <section className="py-20 md:py-28">
        <Container wide className="max-w-2xl">
          {paragraphs.map((p, i) => (
            <p
              key={i}
              className={i === 0 ? "text-[15px] leading-relaxed text-stone-600" : "mt-4 text-[15px] leading-relaxed text-stone-600"}
              dangerouslySetInnerHTML={{ __html: p }}
            />
          ))}
        </Container>
      </section>
    </>
  );
}
