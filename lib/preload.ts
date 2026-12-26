"use client";

/**
 * Media registry + preloader. Before the site is revealed, every image the
 * current device will show is fetched and decoded: on iPad and up that is
 * every scroll-scene frame, on phones (no scroll animation) each scene's
 * still. Menu images load on both, so cards never pop in.
 */

export type SetName = "desktop";
export type Manifest = {
  id: string;
  ext: string;
  /** Phone image shown instead of the scroll animation. */
  still?: string;
  sets: Record<SetName, { count: number; size: number; base: string }>;
};

const manifests = new Map<string, Manifest>();
const frames = new Map<string, (HTMLImageElement | undefined)[]>();
const listeners = new Set<() => void>();

/** Phones (below Tailwind's md) get stills; iPad and up get the scroll scenes. */
export const isPhone = () => window.matchMedia("(max-width: 767.98px)").matches;

export const prefersReducedData = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

export function frameUrl(m: Manifest, set: SetName, i: number) {
  return `${m.sets[set].base}${String(i + 1).padStart(4, "0")}.${m.ext}`;
}

export function getManifest(id: string) {
  return manifests.get(id);
}

/** Returns the requested frame, or the nearest one already decoded. */
export function getFrame(id: string, index: number): HTMLImageElement | undefined {
  const list = frames.get(id);
  if (!list?.length) return undefined;
  const i = Math.max(0, Math.min(list.length - 1, index));
  if (list[i]) return list[i];
  for (let d = 1; d < list.length; d++) {
    if (list[i - d]) return list[i - d];
    if (list[i + d]) return list[i + d];
  }
  return undefined;
}

export function frameCount(id: string) {
  return frames.get(id)?.length ?? 0;
}

export function onFramesChange(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
const notify = () => listeners.forEach((cb) => cb());

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => (img.decode ? img.decode().catch(() => undefined) : Promise.resolve()).then(() => resolve(img));
    img.onerror = () => reject(new Error(`failed ${url}`));
    img.src = url;
  });
}

async function runPool<T>(items: T[], concurrency: number, fn: (x: T) => Promise<void>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

type PreloadOptions = {
  sceneIds: string[];
  /** Extra images (menu layers, posters) to fetch and decode. */
  images: string[];
  onProgress?: (loaded: number, total: number) => void;
};

let started: Promise<void> | null = null;

/** Loads everything. Failed assets count as done so progress never stalls. */
export function preloadAll({ sceneIds, images, onProgress }: PreloadOptions) {
  if (started) return started;
  started = (async () => {
    const set: SetName = "desktop";
    const phone = isPhone();
    const light = prefersReducedData();

    // 1. manifests
    const loaded = await Promise.all(
      sceneIds.map(async (id) => {
        try {
          const res = await fetch(`/sequences/${id}/manifest.json`);
          const m = (await res.json()) as Manifest;
          manifests.set(id, m);
          return m;
        } catch {
          return null;
        }
      }),
    );

    // 2. build the job list (frames or stills for this device + images + fonts)
    type Job = { url: string; scene?: string; index?: number };
    const jobs: Job[] = [];
    for (const m of loaded) {
      if (!m) continue;
      if (phone) {
        jobs.push({ url: m.still ?? `/sequences/${m.id}/still.webp` });
        continue;
      }
      const count = m.sets[set].count;
      frames.set(m.id, new Array(count).fill(undefined));
      // Reduced motion / Save-Data: only the frames the steps rest on.
      const indices = light ? [0, Math.round(count * 0.45), count - 1] : Array.from({ length: count }, (_, i) => i);
      // Coarse-to-fine order: every 6th frame first, so early timeouts still scrub.
      const coarse = indices.filter((i) => i % 6 === 0);
      const fine = indices.filter((i) => i % 6 !== 0);
      for (const i of [...coarse, ...fine]) jobs.push({ url: frameUrl(m, set, i), scene: m.id, index: i });
    }
    for (const url of images) jobs.push({ url });

    const total = jobs.length + 1; // +1 for fonts
    let done = 0;
    const tick = () => onProgress?.(++done, total);

    const fonts = (document.fonts?.ready ?? Promise.resolve()).then(tick, tick);

    await runPool(jobs, 10, async (job) => {
      try {
        const img = await loadImage(job.url);
        if (job.scene !== undefined && job.index !== undefined) {
          const list = frames.get(job.scene);
          if (list) list[job.index] = img;
        }
      } catch {
        /* counted as done */
      }
      tick();
      if (job.scene && done % 12 === 0) notify();
    });
    await fonts;
    notify();
  })();
  return started;
}
