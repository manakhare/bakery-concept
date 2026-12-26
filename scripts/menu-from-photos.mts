/**
 * Turns transparent product cut-outs (AI-generated or a client's own shoot)
 * into the interactive menu-card layers that BreakableCookie expects.
 *
 *   pnpm menu:from-photos [source-dir] [--only slug,slug]
 *
 * Source files (PNG with alpha), default dir footage/menu:
 *   <slug>-whole.png    the product as shown on the card
 *   <slug>-center.png   what the interaction reveals (molten core, open tub, top-down drink)
 *   <slug>-lid.png      lid-type products only: the lid alone, in place
 *
 * Writes public/menu/<slug>/{whole,center[,lid]}.webp at 640×640.
 *
 * Framing is normalised so every card looks consistent: each layer is
 * trimmed to its visible pixels and fitted into the same safe area. Lid-type
 * products are the exception: their layers are fitted together using one
 * shared box, so the lid still lands exactly on the tub rim.
 */
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const sharp = require("sharp") as typeof import("sharp");

const args = process.argv.slice(2);
const src = path.resolve(ROOT, args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--only") ?? "footage/menu");
const onlyIdx = args.indexOf("--only");
const only = onlyIdx >= 0 ? new Set(args[onlyIdx + 1].split(",")) : null;

const OUT = 640;
/** Share of the 640 canvas the subject's longest side may use. */
const FILL = { whole: 0.84, center: 0.9, lid: 0.84 } as const;
type Layer = keyof typeof FILL;

type Box = { left: number; top: number; width: number; height: number };

/** Bounding box of pixels with meaningful alpha (ignores faint shadow haze). */
async function alphaBox(file: string): Promise<Box> {
  const { data, info } = await sharp(file).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[y * info.width + x] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return { left: 0, top: 0, width: info.width, height: info.height };
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

const union = (a: Box, b: Box): Box => {
  const left = Math.min(a.left, b.left), top = Math.min(a.top, b.top);
  return { left, top, width: Math.max(a.left + a.width, b.left + b.width) - left, height: Math.max(a.top + a.height, b.top + b.height) - top };
};

async function render(file: string, box: Box, fill: number, out: string) {
  const meta = await sharp(file).metadata();
  // Pad the crop a little so soft shadows and steam aren't cut hard.
  const pad = Math.round(Math.max(box.width, box.height) * 0.04);
  const crop = {
    left: Math.max(0, box.left - pad),
    top: Math.max(0, box.top - pad),
    width: Math.min(meta.width! - Math.max(0, box.left - pad), box.width + pad * 2),
    height: Math.min(meta.height! - Math.max(0, box.top - pad), box.height + pad * 2),
  };
  const target = Math.round(OUT * fill);
  const scale = target / Math.max(crop.width, crop.height);
  const w = Math.round(crop.width * scale), h = Math.round(crop.height * scale);
  const subject = await sharp(file).ensureAlpha().extract(crop).resize(w, h, { kernel: "lanczos3" }).png().toBuffer();
  await sharp({ create: { width: OUT, height: OUT, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: subject, left: Math.round((OUT - w) / 2), top: Math.round((OUT - h) / 2) }])
    .webp({ quality: 84, alphaQuality: 90, effort: 6 })
    .toFile(out);
}

const slugs = [...new Set((await readdir(src)).filter((f) => /-(whole|center|lid)\.png$/.test(f)).map((f) => f.replace(/-(whole|center|lid)\.png$/, "")))];
for (const slug of slugs.sort()) {
  if (only && !only.has(slug)) continue;
  const file = (l: Layer) => path.join(src, `${slug}-${l}.png`);
  const layers = (Object.keys(FILL) as Layer[]).filter((l) => existsSync(file(l)));
  if (!layers.includes("whole") || !layers.includes("center")) {
    console.warn(`skip ${slug}: needs whole + center`);
    continue;
  }
  const dir = path.join(ROOT, "public", "menu", slug);
  await mkdir(dir, { recursive: true });
  const boxes = Object.fromEntries(await Promise.all(layers.map(async (l) => [l, await alphaBox(file(l))] as const))) as Record<Layer, Box>;

  if (layers.includes("lid")) {
    // Lid products: one shared box keeps tub, contents and lid registered.
    const shared = layers.map((l) => boxes[l]).reduce(union);
    for (const l of layers) await render(file(l), shared, FILL.whole, path.join(dir, `${l}.webp`));
  } else {
    for (const l of layers) await render(file(l), boxes[l], FILL[l], path.join(dir, `${l}.webp`));
  }
  console.log(`${slug}: ${layers.join(", ")}`);
}
