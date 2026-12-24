import sharp from "sharp";
import path from "node:path";

const SOURCE = "E:/Subhankar 17112025/Stone Art Website 2026/Logo/Stone Art Logo-Icon.png";
const APP_DIR = path.join(process.cwd(), "app");

async function makeIcon(size, outPath) {
  await sharp(SOURCE)
    .resize({ width: size, height: size, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(outPath);
  console.log("wrote", outPath, size);
}

await makeIcon(512, path.join(APP_DIR, "icon.png"));
await makeIcon(180, path.join(APP_DIR, "apple-icon.png"));
