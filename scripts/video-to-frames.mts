/**
 * Turns a real clip (AI-generated or client-shot) into a scroll-scene frame
 * sequence that replaces the placeholders. Requires ffmpeg on PATH.
 *
 *   node scripts/video-to-frames.mts <scene-id> <video-file> [--desktop 60]
 *        [--desktop-size 1152] [--quality 78] [--crop square|none]
 *        [--still 0.85] [--still-crop 0.8]
 *
 * --still picks the moment (0–1 through the clip) saved as still.webp, the
 * image phones show instead of the scroll animation; --still-crop zooms in
 * on the centre so the product fills more of it.
 *
 * Example:
 *   node scripts/video-to-frames.mts break ./footage/cookie-break.mp4
 *
 * Writes public/sequences/<scene>/desktop/NNNN.webp, still.webp and
 * manifest.json in exactly the format lib/preload.ts expects. The frames play
 * on iPad and up; phones show only the still. Tips for good source footage:
 * locked-off camera, plain background matching the scene colour, 3–6 seconds,
 * the "action" (dip / break / pour) spread evenly across the clip.
 */
import { execFileSync } from "node:child_process";
import { mkdir, readdir, rm, writeFile, rename } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const [sceneId, input, ...rest] = process.argv.slice(2);
if (!sceneId || !input) {
  console.error("usage: node scripts/video-to-frames.mts <scene-id> <video-file> [--desktop 60] [--mobile 30] [--crop square|none]");
  process.exit(1);
}
// The scene folder is wiped below, so the id must never point outside it.
if (!/^[a-z0-9][a-z0-9-]*$/i.test(sceneId)) {
  console.error(`"${sceneId}" is not a scene id. Use letters, numbers and dashes.`);
  process.exit(1);
}
const flag = (name: string, def: string) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : def;
};

const SETS = {
  desktop: { frames: Number(flag("desktop", "60")), size: Number(flag("desktop-size", "1152")) },
};
const crop = flag("crop", "square");
const quality = flag("quality", "78");
const stillAt = Math.min(0.99, Math.max(0, Number(flag("still", "0.85"))));
const stillCrop = Number(flag("still-crop", "0.8"));

const duration = Number(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", input]).toString().trim(),
);

const cropFilter = crop === "square" ? "crop='min(iw,ih)':'min(iw,ih)'," : "";
const dir = path.join(ROOT, "public", "sequences", sceneId);
await rm(dir, { recursive: true, force: true });

for (const [set, { frames, size }] of Object.entries(SETS)) {
  const out = path.join(dir, set);
  await mkdir(out, { recursive: true });
  const fps = frames / duration;
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-i", input,
    "-vf", `${cropFilter}fps=${fps.toFixed(4)},scale=${size}:${size}:flags=lanczos`,
    "-frames:v", String(frames),
    "-an", "-c:v", "libwebp", "-quality", quality, "-compression_level", "5",
    path.join(out, "%04d.webp"),
  ]);
  const written = (await readdir(out)).filter((f) => f.endsWith(".webp")).sort();
  // Renumber defensively in case ffmpeg produced fewer frames than requested.
  for (const [i, f] of written.entries()) {
    const want = `${String(i + 1).padStart(4, "0")}.webp`;
    if (f !== want) await rename(path.join(out, f), path.join(out, want));
  }
  (SETS as Record<string, { frames: number; size: number }>)[set].frames = written.length;
  console.log(`${sceneId}/${set}: ${written.length} frames @ ${size}px`);
}

// Phone still: one moment of the clip, zoomed on the centre.
execFileSync("ffmpeg", [
  "-v", "error", "-y", "-ss", (duration * stillAt).toFixed(3), "-i", input, "-frames:v", "1",
  "-vf", `${cropFilter}crop=iw*${stillCrop}:ih*${stillCrop},scale=960:960:flags=lanczos`,
  "-c:v", "libwebp", "-quality", "82", path.join(dir, "still.webp"),
]);
console.log(`${sceneId}/still.webp @ ${Math.round(stillAt * 100)}%`);

const manifest = {
  id: sceneId,
  ext: "webp",
  still: `/sequences/${sceneId}/still.webp`,
  sets: Object.fromEntries(Object.entries(SETS).map(([k, v]) => [k, { count: v.frames, size: v.size, base: `/sequences/${sceneId}/${k}/` }])),
};
await writeFile(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("manifest written. Real footage has its own background, so match the scene's bg colours in content/scenes.ts.");
