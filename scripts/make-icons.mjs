// Makes the app icons (PNG) from public/icons/icon.svg.
// Run with: npm run icons   (only needed if you change the icon)
import sharp from "sharp";
import { readFile } from "node:fs/promises";

const svg = await readFile("public/icons/icon.svg");
const out = [
  ["icon-192.png", 192, 0],
  ["icon-512.png", 512, 0],
  ["apple-touch-icon.png", 180, 0],
  ["maskable-512.png", 512, 64], // extra padding so Android can crop it into a circle
];
for (const [name, size, pad] of out) {
  const inner = size - pad * 2;
  const img = await sharp(svg).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: "#ea580c" } })
    .composite([{ input: img, top: pad, left: pad }])
    .png()
    .toFile(`public/icons/${name}`);
  console.log("made", name);
}
