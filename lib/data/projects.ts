import type { Project } from "@/lib/types";
import raw from "./projects.json";

/**
 * Projects are managed in the admin at admin.panelart.in → Projects.
 * `scripts/pull-projects.mjs` refreshes `lib/data/projects.json` from Neon
 * on every build. Do not edit the JSON file by hand.
 */
export const projects: Project[] = raw as Project[];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getRelatedProjects(project: Project, limit = 3): Project[] {
  return projects
    .filter((p) => p.id !== project.id && p.category === project.category)
    .concat(projects.filter((p) => p.id !== project.id && p.category !== project.category))
    .slice(0, limit);
}
