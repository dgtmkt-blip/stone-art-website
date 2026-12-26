import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { RichPolicyBody } from "@/components/RichPolicyBody";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("terms");

export const metadata: Metadata = {
  title: page.metaTitle || "Terms of Use",
  robots: { index: false },
};

const DEFAULT_BODY =
  "This page is a placeholder. Stoneart / Panelart Decor Pvt Ltd's final terms of use for this website will be published here once approved. For any question in the meantime, please [contact us directly](/contact).";

export default function TermsPage() {
  const body = str(page, "body", DEFAULT_BODY);

  return (
    <>
      <PageHero
        title={str(page, "hero_heading", "Terms of Use")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]}
        tone="graphite"
      />
      <section className="py-20 md:py-28">
        <Container wide className="max-w-3xl">
          <RichPolicyBody source={body} />
        </Container>
      </section>
    </>
  );
}
