import { siteSettings } from "@/lib/data/site-settings";
import type { Product } from "@/lib/types";

const SITE_URL = "https://panelart.in";
const ORG_ID = `${SITE_URL}/#organization`;

/** Street, postcode and city come from the single address in site-settings. */
function addressParts() {
  const lines = siteSettings.contact.addressLines.map((l) => l.replace(/,\s*$/, ""));
  const streetAddress = lines.slice(0, -1).join(", ");
  const last = lines[lines.length - 1];
  return { streetAddress, postalCode: last.match(/\d{6}/)?.[0] };
}

const EXPORT_MARKETS = [
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Saudi Arabia",
  "Australia",
  "Singapore",
  "Germany",
  "France",
  "Netherlands",
  "Canada",
];

export function organizationJsonLd() {
  const { streetAddress, postalCode } = addressParts();
  const sameAs = siteSettings.socialLinks.map((s) => s.href).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness", "Manufacturer"],
    "@id": ORG_ID,
    name: siteSettings.company,
    alternateName: [siteSettings.brand, "Stoneart", "Panelart"],
    url: SITE_URL,
    logo: `${SITE_URL}/images/brand/stoneart-logo-color.png`,
    image: `${SITE_URL}/images/site/home/hero.webp`,
    email: siteSettings.contact.email,
    telephone: siteSettings.contact.phones,
    slogan: "Natural stone, reimagined for architecture.",
    description:
      "East India's flexible natural stone veneer manufacturer and exporter. Stoneart by Panelart Decor supplies thin, flexible stone veneer and Poly Stone wall cladding sheets to architects, specifiers and distributors worldwide.",
    keywords: [
      "natural stone veneer",
      "flexible stone veneer",
      "stone veneer exporter from India",
      "natural stone exporter India",
      "stone veneer manufacturer Kolkata",
      "poly stone wall cladding",
      "slate veneer",
      "quartzite veneer",
      "sandstone veneer",
      "marble veneer",
      "natural stone decor",
    ].join(", "),
    knowsAbout: [
      "Flexible natural stone veneer",
      "Thin stone veneer sheets",
      "Poly stone wall cladding",
      "Stone veneer manufacturing",
      "Stone veneer export",
      "Architectural stone surfaces",
    ],
    areaServed: [
      { "@type": "Country", name: "India" },
      ...EXPORT_MARKETS.map((name) => ({ "@type": "Country", name })),
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: "Kolkata",
      addressRegion: "West Bengal",
      ...(postalCode ? { postalCode } : {}),
      addressCountry: "IN",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "18:30",
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Stoneart",
    url: SITE_URL,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function howToJsonLd(data: {
  name: string;
  description: string;
  url: string;
  steps: { name: string; text: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: data.name,
    description: data.description,
    url: data.url,
    step: data.steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function itemListJsonLd(url: string, items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: it.url,
    })),
  };
}

export function blogJsonLd(posts: { slug: string; title: string; date: string; updated?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    name: "Stoneart Blog",
    url: `${SITE_URL}/blog`,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${SITE_URL}/blog/${p.slug}`,
      datePublished: p.date,
      dateModified: p.updated ?? p.date,
    })),
  };
}

export function articleJsonLd(post: {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  image: string;
}) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: `${SITE_URL}${post.image}`,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: url,
    url,
  };
}

export function breadcrumbJsonLd(items: { label: string; href?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: `${SITE_URL}${item.href === "/" ? "" : item.href}` } : {}),
    })),
  };
}

export function productJsonLd(product: Product) {
  const isNatural = product.category === "natural-stone";
  const productUrl = `${SITE_URL}/products/${product.category}/${product.slug}`;
  const additionalProperty: { "@type": "PropertyValue"; name: string; value: string }[] = [];
  if (product.thickness) additionalProperty.push({ "@type": "PropertyValue", name: "Thickness", value: product.thickness });
  if (product.weight) additionalProperty.push({ "@type": "PropertyValue", name: "Weight", value: product.weight });
  if (product.backing) additionalProperty.push({ "@type": "PropertyValue", name: "Backing", value: product.backing });
  if (product.finish) additionalProperty.push({ "@type": "PropertyValue", name: "Finish", value: product.finish });
  additionalProperty.push({
    "@type": "PropertyValue",
    name: "HS Code",
    value: isNatural ? "6802 / 2515 / 2516" : "6810",
  });
  additionalProperty.push({ "@type": "PropertyValue", name: "Country of Origin", value: "India" });
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.name} ${product.typeLabel}`,
    sku: product.productCode,
    mpn: product.productCode,
    description: product.shortDescription,
    url: productUrl,
    ...(product.images[0]?.src ? { image: `${SITE_URL}${product.images[0].src}` } : {}),
    category: isNatural ? "Natural Stone Veneer" : "Poly Stone Surface",
    color: product.colourFamily,
    ...(isNatural ? { material: product.collection } : {}),
    size: product.sheetSizes.join(" / "),
    countryOfOrigin: { "@type": "Country", name: "India" },
    additionalProperty,
    brand: { "@type": "Brand", name: siteSettings.brand },
    manufacturer: { "@id": ORG_ID },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      businessFunction: "https://schema.org/Sell",
      priceSpecification: {
        "@type": "PriceSpecification",
        priceCurrency: "INR",
        valueAddedTaxIncluded: false,
        description: "Price on request — bulk, trade and export enquiries welcomed.",
      },
      seller: { "@id": ORG_ID },
      eligibleRegion: EXPORT_MARKETS.map((name) => ({ "@type": "Country", name })),
    },
  };
}
