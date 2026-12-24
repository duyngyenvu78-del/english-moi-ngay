// Regenerates every raster icon from public/icons/icon.svg: node scripts/icons.mjs
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import sharp from "sharp";

const svg = readFileSync("public/icons/icon.svg", "utf8");
const square = svg.replace('rx="116"', 'rx="0"');
const png = (source, size) => sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toBuffer();

writeFileSync("public/icons/icon-192.png", await png(svg, 192));
writeFileSync("public/icons/icon-512.png", await png(svg, 512));
writeFileSync("public/icons/apple-touch-icon.png", await png(square, 180));

// Maskable: artwork inside the 80% safe zone on a full-bleed background.
const inner = await png(square.replace(/<rect [^>]*\/>/, ""), 410);
writeFileSync(
  "public/icons/maskable-512.png",
  await sharp({ create: { width: 512, height: 512, channels: 4, background: "#6c44ee" } }).composite([{ input: inner }]).png().toBuffer(),
);

// ICO container holding PNG images.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(svg, s)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(sizes[i], at);
  header.writeUInt8(sizes[i], at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(image.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
writeFileSync("public/favicon.ico", Buffer.concat([header, ...images]));
copyFileSync("public/favicon.ico", "public/icons/favicon.ico");
copyFileSync("public/icons/apple-touch-icon.png", "public/apple-touch-icon.png");
console.log("icons ok");
