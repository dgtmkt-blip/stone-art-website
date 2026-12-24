/**
 * Typed accessor for page content pulled from Neon at build time.
 * The JSON blob is written by scripts/pull-pages.mjs and keyed by slug.
 *
 * Each page keeps a loose `sections` record so marketing can add a new
 * field in the admin without a type change — unknown keys return "" and
 * pages can render fallback copy inline.
 */

import rawPages from "./pages.json";

export interface PageRecord {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  sections: Record<string, unknown>;
}

const pages = rawPages as Record<string, PageRecord>;

export function getPage(slug: string): PageRecord {
  return pages[slug] || {
    slug,
    title: "",
    metaTitle: "",
    metaDescription: "",
    sections: {},
  };
}

/**
 * Read a string field with a fallback. Trims; returns the fallback if the
 * value is missing / empty / not a string. This is the hot path, so it's
 * tiny on purpose — callers write `str(page, "hero_heading", "Default")`.
 */
export function str(page: PageRecord, key: string, fallback = ""): string {
  const v = page.sections[key];
  if (typeof v !== "string") return fallback;
  const t = v.trim();
  return t || fallback;
}

/** Same as str() but doesn't fall back to a hardcoded default — returns "" if missing. */
export function optStr(page: PageRecord, key: string): string {
  const v = page.sections[key];
  return typeof v === "string" ? v.trim() : "";
}

/** Read an array-of-objects section (e.g. why_features). Empty array fallback. */
export function arr<T = Record<string, unknown>>(page: PageRecord, key: string): T[] {
  const v = page.sections[key];
  return Array.isArray(v) ? (v as T[]) : [];
}
