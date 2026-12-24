import type { NavItem } from "@/lib/types";

/**
 * Single source of truth for the global navigation. Header (desktop mega-menu
 * + mobile drawer) and Footer both read from this — edit here only.
 */
export const mainNav: NavItem[] = [
  {
    label: "Products",
    href: "/products",
    children: [
      {
        label: "Natural Stone",
        href: "/products/natural-stone",
        description: "Genuine slate & quartz veneer, cut thin and flexible.",
      },
      {
        label: "Poly Stone",
        href: "/products/poly-stone",
        description: "Large-format Poly Stone sheets with natural stone textures.",
      },
    ],
  },
  {
    label: "About Us",
    href: "/about",
    children: [
      { label: "The Product", href: "/about/the-product" },
      { label: "Why Stoneart", href: "/about/why-stoneart" },
      {
        label: "Technical Data",
        href: "/about/technical-data",
        children: [
          { label: "Sheet Sizes", href: "/about/technical-data#sheet-sizes" },
          { label: "Technical Data Sheet", href: "/about/technical-data#downloads" },
        ],
      },
    ],
  },
  {
    label: "About Product",
    href: "/manufacturing",
    children: [
      {
        label: "Manufacturing",
        href: "/manufacturing",
        description: "How Stoneart turns raw stone into thin, flexible sheets.",
      },
      {
        label: "Backing",
        href: "/backing",
        description: "Poly, translucent and fleece backings and where each one fits.",
      },
      {
        label: "Packing",
        href: "/packing",
        description: "How sheets are packed and protected for transport.",
      },
      {
        label: "Installation",
        href: "/installation",
        description: "A general guide to installing Stoneart veneer.",
      },
      {
        label: "Certification",
        href: "/certification",
        description: "CE marking, fire safety, material and VOC emission reports.",
      },
    ],
  },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  {
    label: "Download",
    href: "/catalogue",
    children: [
      {
        label: "Catalogue",
        href: "/catalogue",
        description: "The complete Stoneart natural stone veneer product catalogue.",
      },
      {
        label: "Certification",
        href: "/certification",
        description: "CE marking, fire safety, material and VOC emission reports.",
      },
    ],
  },
  { label: "Contact", href: "/contact" },
];

export const footerNav = {
  products: [
    { label: "Natural Stone Veneer", href: "/products/natural-stone" },
    { label: "Poly Stone Cladding", href: "/products/poly-stone" },
    { label: "Catalogue", href: "/catalogue" },
    { label: "Pricing", href: "/price" },
  ],
  trade: [
    { label: "Stone Veneer Exporter", href: "/exporter" },
    { label: "Manufacturer — Kolkata", href: "/manufacturer" },
    { label: "Request a Quote", href: "/contact" },
    { label: "Technical Data", href: "/about/technical-data" },
  ],
  about: [
    { label: "About Stoneart", href: "/about" },
    { label: "The Product", href: "/about/the-product" },
    { label: "Why Stoneart", href: "/about/why-stoneart" },
    { label: "Certification", href: "/certification" },
  ],
  resources: [
    { label: "Manufacturing", href: "/manufacturing" },
    { label: "Backing", href: "/backing" },
    { label: "Packing", href: "/packing" },
    { label: "Installation", href: "/installation" },
    { label: "Projects", href: "/projects" },
    { label: "Blog", href: "/blog" },
  ],
};
