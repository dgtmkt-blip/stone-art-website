import pagesJson from "./pages.json";

type SocialLink = { label: string; href: string };

type SiteOverrides = {
  brand?: string;
  company?: string;
  domain?: string;
  tagline?: string;
  address_lines?: string[];
  phones?: string[];
  email?: string;
  hours?: string;
  map_embed_src?: string;
  material_disclaimer?: string;
  social_links?: SocialLink[];
  default_meta_title?: string;
  default_meta_description?: string;
};

const DEFAULTS = {
  brand: "STONEART",
  company: "Panelart Decor Pvt Ltd",
  domain: "panelart.in",
  tagline: "Natural stone, reimagined for architecture.",
  contact: {
    addressLines: [
      "The Regency, Unit 3, 2nd Floor,",
      "6 Hungerford Street,",
      "Kolkata-700017, India",
    ],
    phones: ["+91 33 4066 0166", "+91 33 2283 0166"],
    hours: "Monday – Saturday · 10:00 AM – 6:30 PM",
    email: "global@panelart.in" as string | undefined,
    mapEmbedSrc:
      "https://maps.google.com/maps?q=6%20Hungerford%20Street%20Kolkata%20700017&t=m&z=15&output=embed&iwloc=near",
  },
  socialLinks: [] as SocialLink[],
  materialDisclaimer:
    "Natural materials may display variations in colour, texture and pattern. Please refer to physical samples when making final selections.",
  defaults: {
    metaTitle: "Natural Stone Veneer Manufacturer & Exporter | Stoneart India",
    metaDescription:
      "Flexible natural stone veneer & Poly Stone cladding — East India's manufacturer & exporter from Kolkata. Slate, quartzite, sandstone & marble sheets, shipped worldwide.",
  },
};

const raw = ((pagesJson as unknown as Record<string, { sections?: SiteOverrides }>)._site?.sections ?? {}) as SiteOverrides;

function arr(v: unknown, fallback: string[]): string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string") && v.length > 0 ? (v as string[]) : fallback;
}
function str(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim() !== "" ? v : fallback;
}
function social(v: unknown, fallback: SocialLink[]): SocialLink[] {
  if (!Array.isArray(v)) return fallback;
  const out = v.filter(
    (x): x is SocialLink =>
      !!x && typeof x === "object" && typeof (x as SocialLink).label === "string" && typeof (x as SocialLink).href === "string",
  );
  return out;
}

export const siteSettings = {
  brand: str(raw.brand, DEFAULTS.brand),
  company: str(raw.company, DEFAULTS.company),
  domain: str(raw.domain, DEFAULTS.domain),
  tagline: str(raw.tagline, DEFAULTS.tagline),
  contact: {
    addressLines: arr(raw.address_lines, DEFAULTS.contact.addressLines),
    phones: arr(raw.phones, DEFAULTS.contact.phones),
    hours: str(raw.hours, DEFAULTS.contact.hours),
    email: str(raw.email, DEFAULTS.contact.email ?? "") || undefined,
    mapEmbedSrc: str(raw.map_embed_src, DEFAULTS.contact.mapEmbedSrc),
  },
  socialLinks: social(raw.social_links, DEFAULTS.socialLinks),
  materialDisclaimer: str(raw.material_disclaimer, DEFAULTS.materialDisclaimer),
  defaults: {
    metaTitle: str(raw.default_meta_title, DEFAULTS.defaults.metaTitle),
    metaDescription: str(raw.default_meta_description, DEFAULTS.defaults.metaDescription),
  },
} as const;
