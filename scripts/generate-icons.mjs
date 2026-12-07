import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Use the image renderer already installed with Next; no new build dependency.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const root = new URL("../", import.meta.url);
const source = await readFile(new URL("public/favicon-v2.svg", root));
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => sharp(source).resize(size, size).png().toBuffer()));

for (const [index, size] of sizes.entries()) {
  if (size !== 48) await writeFile(new URL(`public/favicon-${size}x${size}.png`, root), images[index]);
}

// ICO container with explicit 16/32/48px PNG entries, all from the same source.
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
for (const [index, size] of sizes.entries()) {
  const entry = 6 + index * 16;
  directory[entry] = size;
  directory[entry + 1] = size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(images[index].length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += images[index].length;
}
await writeFile(new URL("public/favicon.ico", root), Buffer.concat([directory, ...images]));

// Home-screen icons intentionally retain an opaque matte-black background.
await sharp(source).resize(180, 180).flatten({ background: "#0B0B0C" }).png()
  .toFile(fileURLToPath(new URL("public/apple-touch-icon.png", root)));
console.log("Generated transparent tab icons and the opaque Apple touch variant.");
