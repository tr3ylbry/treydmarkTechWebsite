import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const root = new URL("../../", import.meta.url);
const asset = (name) => readFile(new URL(`public/${name}`, root));

test("tab source preserves every existing monogram path without a raster, background or frame", async () => {
  const source = (await asset("favicon-v2.svg")).toString();
  const mask = (await asset("safari-pinned-tab.svg")).toString();
  const paths = (svg) => [...svg.matchAll(/<path d="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(paths(source).length, 3);
  assert.deepEqual(paths(source), paths(mask));
  assert.ok(!/<(?:image|rect|filter|linearGradient|radialGradient)\b/.test(source));
  assert.ok(source.includes('viewBox="0 0 512 512"'));
  assert.ok(source.includes('fill="#E6B8A2"'));
});

test("16px and 32px raster fallbacks retain transparent surroundings and visible artwork", async () => {
  for (const size of [16, 32]) {
    const bytes = await asset(`favicon-${size}x${size}.png`);
    const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(info.width, size);
    assert.equal(info.height, size);
    assert.equal(info.channels, 4);
    for (const index of [0, size - 1, size * (size - 1), size * size - 1]) assert.equal(data[index * 4 + 3], 0);
    const visible = [];
    for (let index = 0; index < size * size; index++) if (data[index * 4 + 3] >= 64) visible.push(index);
    assert.ok(visible.length > size, "Monogram must remain visible at tab size");
    assert.ok(visible.length < size * size / 2, "Opaque icon tiles must not return");
    assert.ok(bytes.length < 2048);
  }
});

test("ICO resolutions are complete and its tab entries exactly match the PNG fallbacks", async () => {
  const ico = await asset("favicon.ico");
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
  for (const [index, size] of [16, 32, 48].entries()) {
    const entry = 6 + index * 16;
    assert.equal(ico[entry], size);
    assert.equal(ico[entry + 1], size);
    const length = ico.readUInt32LE(entry + 8);
    const offset = ico.readUInt32LE(entry + 12);
    assert.ok(offset >= 54 && offset + length <= ico.length);
    const png = ico.subarray(offset, offset + length);
    const metadata = await sharp(png).metadata();
    assert.equal(metadata.width, size);
    assert.equal(metadata.height, size);
    if (size !== 48) assert.deepEqual(png, await asset(`favicon-${size}x${size}.png`));
  }
});
