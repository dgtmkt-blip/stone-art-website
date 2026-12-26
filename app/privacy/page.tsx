import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { RichPolicyBody } from "@/components/RichPolicyBody";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("privacy");

export const metadata: Metadata = {
  title: page.metaTitle || "Privacy Policy",
  robots: { index: false },
};

const DEFAULT_BODY =
  "This page is a placeholder. Stoneart / Panelart Decor Pvt Ltd's final privacy policy will be published here once approved. In the meantime, for any question about data submitted through this site, please [contact us directly](/contact).";

export default function PrivacyPage() {
  const body = str(page, "body", DEFAULT_BODY);

  return (
    <>
      <PageHero
        title={str(page, "hero_heading", "Privacy Policy")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
        tone="limestone"
      />
      <section className="py-20 md:py-28">
        <Container wide className="max-w-3xl">
          <RichPolicyBody source={body} />
        </Container>
      </section>
    </>
  );
}
