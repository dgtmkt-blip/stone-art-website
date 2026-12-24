import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { ProjectFilterGrid } from "@/components/ProjectFilterGrid";
import { projects } from "@/lib/data/projects";
import { getPage, str } from "@/lib/data/pages";

const page = getPage("projects");

export const metadata: Metadata = {
  title: page.metaTitle || "Projects Using Stoneart Stone Veneer",
  description:
    page.metaDescription ||
    "A gallery of architectural projects specifying Stoneart natural stone and Poly Stone surfaces.",
  robots: { index: false },
};

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow={str(page, "hero_eyebrow", "Our Work")}
        title={str(page, "hero_heading", "Projects")}
        description={str(page, "hero_subheading", "A selection of residential, hospitality, commercial, retail and furniture projects.")}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]}
        tone="silver"
        image={str(page, "hero_image", "/images/site/banners/projects.webp")}
      />
      <section className="py-20 md:py-28">
        <Container wide>
          <ProjectFilterGrid projects={projects} />
        </Container>
      </section>
    </>
  );
}
