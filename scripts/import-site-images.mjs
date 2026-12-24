/**
 * Converts the designer-supplied website images to web-ready WebP.
 *
 *   node scripts/import-site-images.mjs [path-to-Website-Images-folder]
 *
 * Reads   <Website Images>/Homepage only images and /Wide Banners (reusable pool)
 *         (default: ../Website Images)
 * Writes  public/images/site/home/*.webp and public/images/site/banners/*.webp
 *
 * To add or swap an image, edit the FILES list below (source name -> output name).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.resolve(ROOT, process.argv[2] ?? "../Website Images");
const OUT = path.join(ROOT, "public/images/site");

const HOME = "Homepage only images";
const BANNERS = "Wide Banners (reusable pool)";
const ABOUT = "ABout Section";
const MANUFACTURING = "Manufacturing";
const ROOT_SRC = ".";

const FILES = [
  [HOME, "Home-hero banner.jpg", "home/hero"],
  [HOME, "Home--Nature's-surface-macro-shot.jpg", "home/nature-surface"],
  [HOME, "Home--Natural-Stone-World.jpg", "home/natural-stone-world"],
  [HOME, "Home--Poly-STone-World.jpg", "home/poly-stone-world"],
  [HOME, "Home-Application-Mosaic-large-tile.jpg", "home/mosaic-feature-walls"],
  [HOME, "Home--Application-mosaic-1-small hospitality.jpg", "home/mosaic-hospitality"],
  [HOME, "Home--Application-mosaic-2-small-tiles curved surfaces.jpg", "home/mosaic-curved-surfaces"],
  [HOME, "Home--Application-mosaic-3-small-image living room.jpg", "home/mosaic-living-room"],
  [HOME, "Home--Application-mosaic-4-small-image-Commercial-space.jpg", "home/mosaic-commercial"],
  [BANNERS, "About.jpg", "banners/about"],
  [BANNERS, "About-The-Product.png", "banners/about-the-product"],
  [BANNERS, "About-Why Stoneart.jpg", "banners/about-why-stoneart"],
  [BANNERS, "About--Technical-Data.jpg", "banners/about-technical-data"],
  [BANNERS, "Backing.jpg", "banners/backing"],
  [BANNERS, "Contact-Us.jpg", "banners/contact"],
  [BANNERS, "Installation.jpg", "banners/installation"],
  [BANNERS, "Manufacturing.jpg", "banners/manufacturing"],
  [BANNERS, "Packing.jpg", "banners/packing"],
  [BANNERS, "Projects.jpg", "banners/projects"],
  // 2026-10-14: product category banners + About section photography delivered by designer.
  [ROOT_SRC, "Naural-Stone-banner.jpg", "banners/natural-stone"],
  [ROOT_SRC, "Poly-Stone.jpg", "banners/poly-stone"],
  [ABOUT, "About -Landing Page.jpg", "about/about-landing"],
  [ABOUT, "The Product- surface character.jpg", "about/the-product-surface-character"],
  [ABOUT, "The-product--flexibility.jpg", "about/the-product-flexibility"],
  [ABOUT, "The-product--sheet-detail.jpg", "about/the-product-sheet-detail"],
  [ABOUT, "Why-stoneart-1-tile-Genuine-material.jpg", "about/why-stoneart-1-genuine"],
  [ABOUT, "Why-stoneart-2-tile-thin and flexible.jpg", "about/why-stoneart-2-flexible"],
  [ABOUT, "Why-stoneart-3-tile-Lightweight handling.jpg", "about/why-stoneart-3-lightweight"],
  [ABOUT, "why-stoneart---Tile-4-Design-versatility.jpg", "about/why-stoneart-4-versatility"],
  [ABOUT, "Why-stoneart-5-tile-Specification consistency.jpg", "about/why-stoneart-5-consistency"],
  [ABOUT, "Why-stoneart-6-tile-Considered character.jpg", "about/why-stoneart-6-character"],
  // 2026-10-16: manufacturing stage photos delivered by designer.
  [MANUFACTURING, "Material Sourcing.png", "manufacturing/1-material-sourcing"],
  [MANUFACTURING, "Surface-Preparation.jpg", "manufacturing/2-surface-preparation"],
  [MANUFACTURING, "Backing-&-Processing.jpg", "manufacturing/3-backing-processing"],
  [MANUFACTURING, "Quality-Inspection.jpg", "manufacturing/4-quality-inspection"],
  [MANUFACTURING, "Finishing.jpg", "manufacturing/5-finishing"],
  [MANUFACTURING, "Packing-Preparation.jpg", "manufacturing/6-packing-preparation"],
];

fs.rmSync(OUT, { recursive: true, force: true });
let before = 0;
let after = 0;
for (const [dir, file, out] of FILES) {
  const src = path.join(SRC, dir, file);
  if (!fs.existsSync(src)) {
    console.warn("MISSING:", path.join(dir, file));
    continue;
  }
  const dest = path.join(OUT, `${out}.webp`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(src).webp({ quality: 80 }).toFile(dest);
  if (out === "home/hero" || out.startsWith("banners/")) {
    for (const width of [800, 1600]) {
      await sharp(src).resize({ width }).webp({ quality: 78 }).toFile(path.join(OUT, `${out}-${width}.webp`));
    }
  } else if (out.startsWith("about/") || out.startsWith("manufacturing/")) {
    // Body photos: one responsive width is enough for 2-up / 3-up grids.
    await sharp(src).resize({ width: 800 }).webp({ quality: 78 }).toFile(path.join(OUT, `${out}-800.webp`));
  }
  before += fs.statSync(src).size;
  after += fs.statSync(dest).size;
  console.log(`${out.padEnd(34)} ${(fs.statSync(dest).size / 1024).toFixed(0)} KB`);
}
console.log(`\nTotal: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
