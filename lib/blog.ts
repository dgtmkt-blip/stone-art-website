import raw from "./data/blog-posts.json";

/**
 * Blog posts are managed in the admin at admin.panelart.in → Blog posts.
 * `scripts/pull-posts.mjs` refreshes `lib/data/blog-posts.json` from Neon
 * on every build. Do not edit the JSON file by hand — and the Markdown
 * files in `content/blog/` are kept as historical reference only.
 */

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  category: string;
  image: string;
  imageAlt: string;
  metaTitle?: string;
  metaDescription?: string;
  readingMinutes: number;
  body: string;
  faqs: { question: string; answer: string }[];
}

const POSTS = raw as BlogPost[];

export function getAllPosts(): BlogPost[] {
  return POSTS.slice().sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function formatPostDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
