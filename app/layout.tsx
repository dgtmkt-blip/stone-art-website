import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";
import "./globals.css";

/**
 * Self-hosted (not next/font/google) — the Google Fonts build-time fetch is
 * unreliable in some environments (proxies, CI network policies, rate
 * limits) and there's no reason to depend on it. Files are the same Inter
 * and Fraunces variable fonts Google serves, downloaded once into
 * public/fonts/. Each is a single variable-font file covering its whole
 * weight range, declared with a weight range so specific font-weight values
 * used elsewhere in the CSS resolve to the right instance.
 */
const fraunces = localFont({
  variable: "--font-display-loaded",
  display: "swap",
  src: [
    { path: "../public/fonts/fraunces-variable.woff2", weight: "400 600", style: "normal" },
    { path: "../public/fonts/fraunces-italic-variable.woff2", weight: "400 600", style: "italic" },
  ],
});

const inter = localFont({
  variable: "--font-sans-loaded",
  display: "swap",
  src: [{ path: "../public/fonts/inter-variable.woff2", weight: "300 700", style: "normal" }],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://panelart.in"),
  title: {
    default: "Natural Stone Veneer Manufacturer & Exporter | Stoneart India",
    template: "%s | Stoneart",
  },
  description:
    "Flexible natural stone veneer & Poly Stone cladding — East India's manufacturer & exporter from Kolkata. Slate, quartzite, sandstone & marble sheets, shipped worldwide.",
  keywords: [
    "stone veneer exporter from India",
    "natural stone exporter India",
    "flexible stone veneer manufacturer",
    "natural stone veneer India",
    "poly stone wall cladding",
    "stone veneer sheets Kolkata",
    "thin stone veneer India",
    "natural stone decor",
  ],
  applicationName: "Stoneart",
  authors: [{ name: "Panelart Decor Pvt Ltd" }],
  openGraph: {
    title: "Natural Stone Veneer Manufacturer & Exporter from India | Stoneart",
    description:
      "Flexible natural stone veneer & Poly Stone cladding sheets — manufactured in Kolkata, shipped worldwide to architects, specifiers and distributors.",
    siteName: "Stoneart",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/site/home/hero.webp",
        width: 2400,
        height: 1600,
        alt: "Natural stone veneer feature wall by Stoneart — flexible stone cladding from India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Natural Stone Veneer Manufacturer & Exporter from India | Stoneart",
    description:
      "Flexible natural stone veneer & Poly Stone cladding — manufactured in Kolkata, shipped worldwide.",
    images: ["/images/site/home/hero.webp"],
  },
};

export const viewport = {
  themeColor: "#191510",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="flex min-h-dvh flex-col bg-stone-50 font-sans text-stone-900 antialiased">
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
