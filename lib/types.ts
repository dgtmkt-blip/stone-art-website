/**
 * Central content-model types for the Stoneart site.
 * Keep the UI reading from these shapes only — never let a component
 * assume fields that aren't declared here, so swapping placeholder data
 * for the real catalogue later is a data-layer change, not a UI rewrite.
 */

export type ProductCategorySlug = "natural-stone" | "poly-stone";

export type StoneTone =
  | "graphite"
  | "sand"
  | "clay"
  | "slate"
  | "limestone"
  | "charcoal"
  | "copper"
  | "silver";

export interface ProductImage {
  /** Which role this image plays in the gallery. */
  kind: "texture" | "sheet" | "application" | "detail";
  /** Placeholder tint used whenever `src` is absent. */
  tone: StoneTone;
  alt: string;
  /** Full-size photograph under /public. */
  src?: string;
  /** Small version of the photograph for thumbnails. */
  thumbSrc?: string;
}

export interface ProductDownload {
  label: string;
  /** When absent, the UI renders the download as disabled/coming soon rather than linking nowhere. */
  href?: string;
}

export interface TechnicalDataRow {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  productCode: string;
  category: ProductCategorySlug;
  collection: string;
  shortDescription: string;
  /** Full description; paragraphs are separated by a blank line. */
  description: string;
  /** Search-friendly product type, e.g. "Sandstone Veneer Sheet". */
  typeLabel: string;
  thumbnailTone: StoneTone;
  /** Grid-card photograph (4:5). When absent the card shows a `thumbnailTone` placeholder. */
  thumbnailSrc?: string;
  images: ProductImage[];
  colourFamily: string;
  finish: string;
  sheetSizes: string[];
  thickness?: string;
  weight?: string;
  backing?: string;
  features: string[];
  applications: string[];
  technicalData: TechnicalDataRow[];
  downloads: ProductDownload[];
  featured?: boolean;
}

export type ProjectCategory =
  | "Residential"
  | "Hospitality"
  | "Commercial"
  | "Retail"
  | "Furniture";

export interface Project {
  id: string;
  slug: string;
  title: string;
  location?: string;
  category: ProjectCategory;
  year?: string;
  productsUsed: string[];
  architect?: string;
  description: string;
  coverTone: StoneTone;
  /** Real cover photograph URL; falls back to StoneSwatch tone when empty. */
  coverImageUrl?: string;
  metaTitle?: string;
  metaDescription?: string;
  featured?: boolean;
  /** Each gallery image renders its real `src` when present, else a `tone` placeholder. */
  gallery: { tone: StoneTone; alt: string; src?: string }[];
}

export interface NavChild {
  label: string;
  href: string;
  description?: string;
  children?: NavChild[];
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChild[];
}
