// Downloads shown on /catalogue and /certification.
// At build time scripts/pull-downloads.mjs refreshes downloads.json from Neon;
// the admin's Downloads section is the source of truth. If the JSON ever
// disappears (fresh clone, build failure) we fall back to the hardcoded list
// below so the two pages always render.
import downloadsJson from "./downloads.json";

export interface DownloadableFile {
  slug: string;
  label: string;
  description: string;
  file: string;
  thumb: string;
  sizeLabel: string;
}

export interface DownloadGroup {
  key: string;
  title: string;
  subtitle: string;
  files: DownloadableFile[];
}

const FALLBACK: Record<"catalogue" | "certification", DownloadGroup> = {
  catalogue: {
    key: "catalogue",
    title: "Product Catalogues",
    subtitle: "The complete Stoneart product reference across both ranges.",
    files: [
      { slug: "natural-stone-catalogue", label: "Natural Stone Veneer Catalogue", description: "Full product reference covering every Stoneart natural stone veneer: colours, finishes, sheet sizes and specifications.", file: "/downloads/stoneart-natural-stone-catalogue.pdf", thumb: "/downloads/stoneart-natural-stone-catalogue-thumb.webp", sizeLabel: "7.7 MB" },
      { slug: "poly-stone-catalogue",    label: "Poly Stone Veneer Catalogue",    description: "Complete reference for the Poly Stone range: large-format sheets with natural stone textures and finishes.",              file: "/downloads/stoneart-poly-stone-catalogue.pdf",    thumb: "/downloads/stoneart-poly-stone-catalogue-thumb.webp",    sizeLabel: "2.6 MB" },
    ],
  },
  certification: {
    key: "certification",
    title: "Certifications & Test Reports",
    subtitle: "Independent certifications and lab reports for Stoneart.",
    files: [
      { slug: "ce-certificate",         label: "CE Marking Certificate",             description: "European Conformity certificate for Stoneart flexible stone veneer construction product compliance.", file: "/certifications/ce-certificate.pdf",                thumb: "/certifications/ce-certificate-thumb.webp",                sizeLabel: "0.5 MB" },
      { slug: "fire-test-report",       label: "Fire Safety Test Report",            description: "Fire performance test report under standardised ignition and flame-spread conditions.",                file: "/certifications/fire-test-report.pdf",              thumb: "/certifications/fire-test-report-thumb.webp",              sizeLabel: "0.3 MB" },
      { slug: "veneer-sheet-test-report", label: "Material Test Report \u2014 Veneer Sheet", description: "Physical and mechanical property verification: thickness, adhesion, flexibility and surface stability.",    file: "/certifications/stone-veneer-sheet-test-report.pdf", thumb: "/certifications/stone-veneer-sheet-test-report-thumb.webp", sizeLabel: "0.6 MB" },
      { slug: "voc-emission-report",    label: "VOC Emission Report",                description: "Volatile organic compound emissions measurement for indoor environment suitability.",                   file: "/certifications/voc-emission-report.pdf",           thumb: "/certifications/voc-emission-report-thumb.webp",           sizeLabel: "0.4 MB" },
    ],
  },
};

const fromJson = downloadsJson as Partial<Record<"catalogue" | "certification", DownloadGroup>>;

export const downloadGroups: Record<"catalogue" | "certification", DownloadGroup> = {
  catalogue:     (fromJson.catalogue     && fromJson.catalogue.files.length     > 0 ? fromJson.catalogue     : FALLBACK.catalogue),
  certification: (fromJson.certification && fromJson.certification.files.length > 0 ? fromJson.certification : FALLBACK.certification),
};
