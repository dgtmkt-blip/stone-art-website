export interface DownloadableFile {
  /** Unique slug — logged to download_requests.file_slug for tracking. */
  slug: string;
  /** Human-readable label — logged to download_requests.file_label. */
  label: string;
  /** Short description shown under the title in the modal card. */
  description: string;
  /** Public path to the PDF. */
  file: string;
  /** Public path to the WebP preview thumbnail (first page). */
  thumb: string;
  /** Human-readable size label (e.g. "7.7 MB"). */
  sizeLabel: string;
}

export interface DownloadGroup {
  key: string;
  title: string;
  subtitle: string;
  files: DownloadableFile[];
}

export const downloadGroups: Record<"catalogue" | "certification", DownloadGroup> = {
  catalogue: {
    key: "catalogue",
    title: "Product Catalogues",
    subtitle: "The complete Stoneart product reference across both ranges.",
    files: [
      {
        slug: "natural-stone-catalogue",
        label: "Natural Stone Veneer Catalogue",
        description:
          "Full product reference covering every Stoneart natural stone veneer: colours, finishes, sheet sizes and specifications.",
        file: "/downloads/stoneart-natural-stone-catalogue.pdf",
        thumb: "/downloads/stoneart-natural-stone-catalogue-thumb.webp",
        sizeLabel: "7.7 MB",
      },
      {
        slug: "poly-stone-catalogue",
        label: "Poly Stone Veneer Catalogue",
        description:
          "Complete reference for the Poly Stone range: large-format sheets with natural stone textures and finishes.",
        file: "/downloads/stoneart-poly-stone-catalogue.pdf",
        thumb: "/downloads/stoneart-poly-stone-catalogue-thumb.webp",
        sizeLabel: "2.6 MB",
      },
    ],
  },
  certification: {
    key: "certification",
    title: "Certifications & Test Reports",
    subtitle: "Independent certifications and lab reports for Stoneart.",
    files: [
      {
        slug: "ce-certificate",
        label: "CE Marking Certificate",
        description:
          "European Conformity certificate for Stoneart flexible stone veneer construction product compliance.",
        file: "/certifications/ce-certificate.pdf",
        thumb: "/certifications/ce-certificate-thumb.webp",
        sizeLabel: "0.5 MB",
      },
      {
        slug: "fire-test-report",
        label: "Fire Safety Test Report",
        description:
          "Fire performance test report under standardised ignition and flame-spread conditions.",
        file: "/certifications/fire-test-report.pdf",
        thumb: "/certifications/fire-test-report-thumb.webp",
        sizeLabel: "0.3 MB",
      },
      {
        slug: "veneer-sheet-test-report",
        label: "Material Test Report — Veneer Sheet",
        description:
          "Physical and mechanical property verification: thickness, adhesion, flexibility and surface stability.",
        file: "/certifications/stone-veneer-sheet-test-report.pdf",
        thumb: "/certifications/stone-veneer-sheet-test-report-thumb.webp",
        sizeLabel: "0.6 MB",
      },
      {
        slug: "voc-emission-report",
        label: "VOC Emission Report",
        description:
          "Volatile organic compound emissions measurement for indoor environment suitability.",
        file: "/certifications/voc-emission-report.pdf",
        thumb: "/certifications/voc-emission-report-thumb.webp",
        sizeLabel: "0.4 MB",
      },
    ],
  },
};
