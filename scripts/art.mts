/**
 * Procedural placeholder art (SVG strings) for the scroll scenes and menu
 * cards. Every function draws into a 1000×1000 space. Swap the rendered
 * output for real AI / photo frames later with scripts/video-to-frames.mts.
 */

export type Palette = { dough: string; chips: string; center: string; drink: string; lid?: string };

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const f = (n: number) => n.toFixed(1);

export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
const toHex = (rgb: number[]) => "#" + rgb.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return toHex(A.map((v, i) => lerp(v, B[i], t)));
}
export const shade = (hex: string, amt: number) => (amt >= 0 ? mix(hex, "#ffffff", amt) : mix(hex, "#000000", -amt));

export const svg = (body: string, defs = "", size = 1000) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 1000" width="${size}" height="${size}"><defs><filter id="blur18" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter><filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>${defs}</defs>${body}</svg>`;

/** Smooth closed path through points (quadratic midpoints). */
function smoothClosed(pts: [number, number][]) {
  const n = pts.length;
  const mid = (i: number) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
  let d = `M${f(mid(n - 1)[0])},${f(mid(n - 1)[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(i);
    d += ` Q${f(pts[i][0])},${f(pts[i][1])} ${f(m[0])},${f(m[1])}`;
  }
  return d + "Z";
}

function blobPath(cx: number, cy: number, rx: number, ry: number, seed: number, wobble = 0.08, n = 28) {
  const R = rng(seed);
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (R() - 0.5) * wobble * 2;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothClosed(pts);
}

/* ------------------------------------------------------------------ */
/* Cookie (top view)                                                   */
/* ------------------------------------------------------------------ */

export function cookieDefs(id: string, cx: number, cy: number, r: number, pal: Palette, seed: number, thin = false) {
  const R = rng(seed);
  const outline = blobPath(cx, cy, r, r, seed + 1, thin ? 0.07 : 0.04, 48);
  const grad = `<radialGradient id="${id}-g" cx="${cx}" cy="${cy}" r="${r}" fx="${cx - r * 0.2}" fy="${cy - r * 0.25}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${shade(pal.dough, 0.22)}"/><stop offset="0.65" stop-color="${pal.dough}"/><stop offset="0.92" stop-color="${shade(pal.dough, -0.22)}"/><stop offset="1" stop-color="${shade(pal.dough, -0.35)}"/></radialGradient>`;
  let cracks = "";
  for (let i = 0; i < (thin ? 12 : 8); i++) {
    const a = R() * Math.PI * 2, d0 = R() * r * 0.7;
    let x = cx + Math.cos(a) * d0, y = cy + Math.sin(a) * d0;
    let d = `M${f(x)},${f(y)}`;
    for (let k = 0; k < 4; k++) {
      x += (R() - 0.5) * r * 0.22; y += (R() - 0.5) * r * 0.22;
      d += ` L${f(x)},${f(y)}`;
    }
    cracks += `<path d="${d}" fill="none" stroke="${shade(pal.dough, -0.3)}" stroke-width="5" stroke-linecap="round" opacity="0.45"/><path d="${d}" transform="translate(-2,-3)" fill="none" stroke="${shade(pal.dough, 0.35)}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
  }
  let chips = "";
  const nChips = thin ? 16 : 12;
  for (let i = 0; i < nChips; i++) {
    const a = R() * Math.PI * 2, d0 = Math.sqrt(R()) * r * 0.78;
    const x = cx + Math.cos(a) * d0, y = cy + Math.sin(a) * d0;
    const s = (thin ? 10 : 16) + R() * (thin ? 12 : 20);
    const pts: [number, number][] = [];
    const sides = 5 + Math.floor(R() * 3);
    for (let k = 0; k < sides; k++) {
      const aa = (k / sides) * Math.PI * 2 + R() * 0.5;
      const rr = s * (0.7 + R() * 0.5);
      pts.push([x + Math.cos(aa) * rr, y + Math.sin(aa) * rr]);
    }
    chips += `<path d="${smoothClosed(pts)}" fill="${pal.chips}"/><ellipse cx="${f(x - s * 0.25)}" cy="${f(y - s * 0.3)}" rx="${f(s * 0.35)}" ry="${f(s * 0.18)}" fill="#fff" opacity="0.22"/>`;
  }
  let salt = "";
  for (let i = 0; i < 7; i++) {
    const a = R() * Math.PI * 2, d0 = R() * r * 0.75;
    salt += `<rect x="${f(cx + Math.cos(a) * d0)}" y="${f(cy + Math.sin(a) * d0)}" width="7" height="5" rx="1" fill="#fff" opacity="0.85" transform="rotate(${f(R() * 90)} ${f(cx + Math.cos(a) * d0)} ${f(cy + Math.sin(a) * d0)})"/>`;
  }
  const defs = `${grad}<clipPath id="${id}-clip"><path d="${outline}"/></clipPath><g id="${id}"><path d="${outline}" fill="url(#${id}-g)"/>${cracks}${chips}${salt}</g>`;
  return { defs, outline };
}

const shadowEllipse = (cx: number, cy: number, rx: number, ry: number, o = 0.28) =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#1a0e07" opacity="${o}" filter="url(#blur18)"/>`;

/* ------------------------------------------------------------------ */
/* Scene: cookie break                                                 */
/* ------------------------------------------------------------------ */

type Pt = [number, number];
function rotAround(p: Pt, pivot: Pt, deg: number): Pt {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const x = p[0] - pivot[0], y = p[1] - pivot[1];
  return [pivot[0] + x * c - y * s, pivot[1] + x * s + y * c];
}

function along(pts: Pt[], frac: number): Pt {
  const L = pts.length - 1;
  const x = frac * L, i = Math.min(L - 1, Math.floor(x)), k = x - i;
  return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
}

export function breakScene(t: number, pal: Palette, opts: { cx?: number; cy?: number; r?: number; id?: string; crumbs?: boolean } = {}) {
  const cx = opts.cx ?? 500, cy = opts.cy ?? 470, r = opts.r ?? 290, id = opts.id ?? "ck";
  const intro = easeOut(seg(t, 0, 0.2));
  const crackT = seg(t, 0.18, 0.32);
  const s = ease(seg(t, 0.3, 0.88));
  const { defs: ckDefs, outline } = cookieDefs(id, cx, cy, r, pal, 7);

  const R = rng(99);
  const crack: Pt[] = [];
  for (let i = 0; i <= 9; i++) {
    const y = cy - r - 25 + ((2 * r + 50) * i) / 9;
    crack.push([cx + (i === 0 || i === 9 ? 0 : (R() - 0.5) * 46), y]);
  }
  const crackD = "M" + crack.map((p) => `${f(p[0])},${f(p[1])}`).join(" L");
  const leftPoly = crackD + ` L-200,1200 L-200,-200 Z`;
  const rightPoly = crackD + ` L1200,1200 L1200,-200 Z`;

  const pivot: Pt = [cx, cy + r * 0.55];
  const dx = s * 165, rot = s * 10;
  const TL = (p: Pt): Pt => { const q = rotAround(p, pivot, -rot); return [q[0] - dx, q[1] + s * 8]; };
  const TR = (p: Pt): Pt => { const q = rotAround(p, pivot, rot); return [q[0] + dx, q[1] - s * 4]; };

  const gooW = 72 * clamp(s * 4);
  const gooFace = gooW > 0 ? `<g clip-path="url(#${id}-clip)"><path d="${crackD}" fill="none" stroke="${pal.center}" stroke-width="${f(gooW)}" stroke-linejoin="round"/><path d="${crackD}" fill="none" stroke="${shade(pal.center, 0.25)}" stroke-width="${f(gooW * 0.25)}" opacity="0.6"/></g>` : "";

  const half = (side: "l" | "r") => {
    const tr = side === "l" ? `translate(${f(-dx)} ${f(s * 8)}) rotate(${f(-rot)} ${pivot[0]} ${pivot[1]})` : `translate(${f(dx)} ${f(-s * 4)}) rotate(${f(rot)} ${pivot[0]} ${pivot[1]})`;
    return `<g transform="${tr}"><g clip-path="url(#${id}-${side})"><use href="#${id}" xlink:href="#${id}"/>${gooFace}</g></g>`;
  };

  // strands
  let strands = "";
  if (s > 0.02) {
    const fracs = [0.16, 0.3, 0.44, 0.58, 0.72, 0.84];
    const widths = [72, 96, 124, 104, 84, 60];
    const breakAt = [0.86, 0.74, 0.97, 0.9, 0.8, 0.7];
    fracs.forEach((fr, i) => {
      const p = along(crack, fr);
      const L = TL(p), Rr = TR(p);
      const w = widths[i] * (1 - 0.5 * s) * (opts.r ? opts.r / 290 : 1);
      if (s < breakAt[i]) {
        const mx = (L[0] + Rr[0]) / 2, my = (L[1] + Rr[1]) / 2;
        const sag = (10 + 130 * s * (0.55 + 0.45 * ((i * 7) % 6) / 5)) * (opts.r ? opts.r / 290 : 1);
        strands += `<path d="M${f(L[0])},${f(L[1] - w / 2)} Q${f(mx)},${f(my + sag - w * 0.42)} ${f(Rr[0])},${f(Rr[1] - w / 2)} L${f(Rr[0])},${f(Rr[1] + w / 2)} Q${f(mx)},${f(my + sag + w * 0.42)} ${f(L[0])},${f(L[1] + w / 2)} Z" fill="${pal.center}"/>`;
        strands += `<path d="M${f(L[0])},${f(L[1] - w / 3)} Q${f(mx)},${f(my + sag - w * 0.1)} ${f(Rr[0])},${f(Rr[1] - w / 3)}" fill="none" stroke="${shade(pal.center, 0.35)}" stroke-width="${f(Math.max(2, w * 0.14))}" opacity="0.5"/>`;
      } else {
        const k = seg(s, breakAt[i], 1);
        const len = (30 + 150 * k) * (opts.r ? opts.r / 290 : 1);
        for (const [P, dir] of [[L, 1], [Rr, -1]] as [Pt, number][]) {
          const tipX = P[0] + dir * 10, tipY = P[1] + len;
          strands += `<path d="M${f(P[0])},${f(P[1] - w / 2)} C${f(P[0] + dir * w)},${f(P[1])} ${f(tipX + w * 0.2)},${f(tipY - len * 0.4)} ${f(tipX)},${f(tipY)} C${f(tipX - w * 0.2)},${f(tipY - len * 0.4)} ${f(P[0] - dir * w * 0.2)},${f(P[1] + w)} ${f(P[0])},${f(P[1] + w / 2)} Z" fill="${pal.center}"/><circle cx="${f(tipX)}" cy="${f(tipY)}" r="${f(Math.max(3, w * 0.45))}" fill="${pal.center}"/>`;
        }
      }
    });
  }

  if (s > 0.01 && s < 0.4) {
    const m = 1 - seg(s, 0.15, 0.4);
    const top = crack.slice(1, -1).map(TL), bot = crack.slice(1, -1).map(TR).reverse();
    strands = `<path d="M${[...top, ...bot].map((q) => `${f(q[0])},${f(q[1])}`).join(" L")} Z" fill="${pal.center}" opacity="${f(m)}"/>` + strands;
  }

  // crumbs
  let crumbs = "";
  if (opts.crumbs !== false && t > 0.28) {
    const C = rng(5);
    const tau = t - 0.28;
    for (let i = 0; i < 16; i++) {
      const p = along(crack, 0.15 + C() * 0.7);
      const vx = (C() - 0.5) * 520, vy = -120 - C() * 260;
      const x = p[0] + vx * tau, y = p[1] + vy * tau + 1500 * tau * tau;
      if (y > 1050) continue;
      const sz = 5 + C() * 10;
      crumbs += `<rect x="${f(x)}" y="${f(y)}" width="${f(sz)}" height="${f(sz * 0.8)}" rx="2" fill="${shade(pal.dough, -0.1 - C() * 0.2)}" transform="rotate(${f(C() * 360 + t * 400)} ${f(x)} ${f(y)})"/>`;
    }
  }

  const crackLine = crackT > 0 && s < 0.05
    ? `<g clip-path="url(#${id}-clip)"><path d="${crackD}" fill="none" stroke="${shade(pal.dough, -0.55)}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${2 * r + 80}" stroke-dashoffset="${f((1 - crackT) * (2 * r + 80))}"/></g>`
    : "";

  const defs = `${ckDefs}<clipPath id="${id}-l"><path d="${leftPoly}"/></clipPath><clipPath id="${id}-r"><path d="${rightPoly}"/></clipPath>`;
  const sc = lerp(0.86, 1, intro), rr = lerp(-14, 0, intro);
  const body = `<g transform="translate(${cx} ${cy}) rotate(${f(rr)}) scale(${f(sc)}) translate(${-cx} ${-cy})">${shadowEllipse(cx, cy + r * 0.92, r * (1 + s * 0.5), r * 0.16)}${strands}${half("l")}${half("r")}${crackLine}</g>${crumbs}`;
  void outline;
  return { defs, body };
}

/* ------------------------------------------------------------------ */
/* Scene: cookie tub dip                                               */
/* ------------------------------------------------------------------ */

const KRAFT = "#E3C79E";

export function tubParts(pal: Palette, id = "tub") {
  const ty = 470, rx = 280, ry = 92, by = 800, brx = 225, bry = 66;
  const k = (y: number) => (y - ty) / (by - ty);
  const xl = (y: number) => lerp(500 - rx, 500 - brx, k(y));
  const xr = (y: number) => lerp(500 + rx, 500 + brx, k(y));
  const rxy = (y: number) => lerp(rx, brx, k(y));
  const ryy = (y: number) => lerp(ry, bry, k(y));
  const band = pal.lid ?? "#6B4329";
  const defs = `<linearGradient id="${id}-body" x1="0" x2="1"><stop offset="0" stop-color="${shade(KRAFT, -0.3)}"/><stop offset="0.35" stop-color="${shade(KRAFT, 0.12)}"/><stop offset="0.65" stop-color="${KRAFT}"/><stop offset="1" stop-color="${shade(KRAFT, -0.38)}"/></linearGradient>
  <linearGradient id="${id}-band" x1="0" x2="1"><stop offset="0" stop-color="${shade(band, -0.3)}"/><stop offset="0.38" stop-color="${shade(band, 0.12)}"/><stop offset="1" stop-color="${shade(band, -0.4)}"/></linearGradient>
  <radialGradient id="${id}-dough" cx="500" cy="480" r="270" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${shade(pal.dough, 0.15)}"/><stop offset="0.8" stop-color="${pal.dough}"/><stop offset="1" stop-color="${shade(pal.dough, -0.3)}"/></radialGradient>
  <clipPath id="${id}-in"><ellipse cx="500" cy="${ty + 4}" rx="${rx - 14}" ry="${ry - 10}"/></clipPath>`;

  const body = `${shadowEllipse(500, by + 30, brx * 1.15, bry * 0.9, 0.35)}
  <path d="M${xl(ty)},${ty} L${xl(by)},${by} A${brx} ${bry} 0 0 0 ${xr(by)},${by} L${xr(ty)},${ty} A${rx} ${ry} 0 0 1 ${xl(ty)},${ty} Z" fill="url(#${id}-body)"/>
  <path d="M${f(xl(600))},600 A${f(rxy(600))} ${f(ryy(600))} 0 0 0 ${f(xr(600))},600 L${f(xr(668))},668 A${f(rxy(668))} ${f(ryy(668))} 0 0 1 ${f(xl(668))},668 Z" fill="url(#${id}-band)"/>
  <circle cx="500" cy="${f(634 + ryy(634))}" r="24" fill="${shade(KRAFT, 0.35)}"/><path d="M500,${f(620 + ryy(634))} q12,14 0,26 q-12,-12 0,-26z" fill="${band}"/>`;

  const rim = `<ellipse cx="500" cy="${ty}" rx="${rx}" ry="${ry}" fill="${shade(KRAFT, -0.45)}"/>`;
  const rimStroke = `<ellipse cx="500" cy="${ty}" rx="${rx - 4}" ry="${ry - 3}" fill="none" stroke="${shade(KRAFT, 0.3)}" stroke-width="9"/>`;

  // cookie surface inside the tub
  const R = rng(11);
  let chips = "";
  for (let i = 0; i < 16; i++) {
    const a = R() * Math.PI * 2, d0 = Math.sqrt(R()) * 230;
    const x = 500 + Math.cos(a) * d0, y = 488 + Math.sin(a) * d0 * 0.3;
    const s = 12 + R() * 16;
    chips += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s)}" ry="${f(s * 0.42)}" fill="${pal.chips}" transform="rotate(${f((R() - 0.5) * 30)} ${f(x)} ${f(y)})"/>`;
  }
  let cracks = "";
  for (let i = 0; i < 9; i++) {
    const a = R() * Math.PI * 2, d0 = 60 + R() * 150;
    const x = 500 + Math.cos(a) * d0, y = 488 + Math.sin(a) * d0 * 0.3;
    cracks += `<path d="M${f(x)},${f(y)} l${f((R() - 0.5) * 60)},${f((R() - 0.5) * 14)} l${f((R() - 0.5) * 50)},${f((R() - 0.5) * 12)}" stroke="${shade(pal.dough, 0.35)}" stroke-width="3" fill="none" opacity="0.8"/>`;
  }
  const surface = `<g clip-path="url(#${id}-in)"><ellipse cx="500" cy="${ty + 4}" rx="${rx}" ry="${ry}" fill="${shade(KRAFT, -0.5)}"/><ellipse cx="500" cy="${ty + 18}" rx="${rx - 18}" ry="${ry - 12}" fill="url(#${id}-dough)"/>${cracks}${chips}</g>`;
  return { defs, body, rim, rimStroke, surface, ty, rx, ry };
}

function pool(pal: Palette, pr: number, seed = 3) {
  if (pr < 2) return "";
  const cx = 500, cy = 490, ry = pr * 0.34;
  return `<path d="${blobPath(cx, cy, pr * 1.12, ry * 1.25, seed + 5, 0.12)}" fill="${shade(pal.dough, -0.25)}" opacity="0.8"/>
  <path d="${blobPath(cx, cy, pr, ry, seed, 0.1)}" fill="${pal.center}"/>
  <path d="${blobPath(cx + 4, cy + 3, pr * 0.8, ry * 0.7, seed + 2, 0.1)}" fill="${shade(pal.center, -0.18)}"/>
  <ellipse cx="${f(cx - pr * 0.32)}" cy="${f(cy - ry * 0.4)}" rx="${f(pr * 0.28)}" ry="${f(ry * 0.18)}" fill="#fff" opacity="0.38"/>
  <ellipse cx="${f(cx + pr * 0.35)}" cy="${f(cy + ry * 0.1)}" rx="${f(pr * 0.08)}" ry="${f(ry * 0.08)}" fill="#fff" opacity="0.3"/>`;
}

export function tubLid(pal: Palette, id = "tub") {
  const c = pal.lid ?? "#6B4329";
  return `<linearGradient id="${id}-lidg" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, -0.35)}"/><stop offset="0.4" stop-color="${shade(c, 0.15)}"/><stop offset="1" stop-color="${shade(c, -0.4)}"/></linearGradient>`;
}
export function tubLidBody(pal: Palette, id = "tub") {
  const c = pal.lid ?? "#6B4329";
  return `<path d="M206,438 L206,468 A294 98 0 0 0 794,468 L794,438 Z" fill="url(#${id}-lidg)"/>
  <ellipse cx="500" cy="438" rx="294" ry="98" fill="${shade(c, 0.08)}"/>
  <ellipse cx="500" cy="438" rx="262" ry="84" fill="none" stroke="${shade(c, 0.22)}" stroke-width="4"/>
  <ellipse cx="500" cy="438" rx="70" ry="23" fill="none" stroke="${shade(c, 0.4)}" stroke-width="5"/>
  <path d="M500,424 q14,12 0,26 q-14,-14 0,-26z" fill="${shade(c, 0.45)}"/>`;
}

function spoon(x: number, y: number, deg: number, id: string, blob?: string) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)})">
    <path d="M-10,-28 L-7,-360 Q0,-372 7,-360 L10,-28 Z" fill="url(#${id}-steel)"/>
    <ellipse cx="0" cy="0" rx="46" ry="32" fill="url(#${id}-steel)"/>
    <ellipse cx="-12" cy="-8" rx="18" ry="8" fill="#fff" opacity="0.55"/>
    ${blob ?? ""}
  </g>`;
}
const steelDefs = (id: string) => `<linearGradient id="${id}-steel" x1="0" x2="1"><stop offset="0" stop-color="#8E939A"/><stop offset="0.45" stop-color="#F2F3F5"/><stop offset="1" stop-color="#7C8188"/></linearGradient>`;

function steam(o: number, t: number) {
  if (o <= 0) return "";
  let s = "";
  [420, 500, 580].forEach((x, i) => {
    const y = 380 - t * 120 - i * 10;
    s += `<path d="M${x},${f(y)} c22,-40 -22,-80 0,-120 s22,-80 0,-120" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="${f(o * 0.45)}" filter="url(#blur6)"/>`;
  });
  return s;
}

export function tubScene(t: number, pal: Palette) {
  const id = "tub";
  const p = tubParts(pal, id);
  const lidT = easeIn(seg(t, 0.04, 0.32));
  const lidO = 1 - seg(t, 0.24, 0.33);
  const pr = lerp(0, 125, easeOut(seg(t, 0.22, 0.5)));
  const steamO = Math.sin(Math.PI * seg(t, 0.12, 0.75));

  let spoonSvg = "";
  let cover = "";
  let strand = "";
  if (t > 0.42) {
    let x: number, y: number, deg: number;
    if (t < 0.58) { const k = ease(seg(t, 0.42, 0.58)); x = lerp(860, 525, k); y = lerp(-80, 470, k); deg = 32; }
    else if (t < 0.7) { const k = ease(seg(t, 0.58, 0.7)); x = lerp(525, 512, k); y = lerp(470, 505, k); deg = 32 - k * 4; }
    else { const k = ease(seg(t, 0.7, 1)); x = lerp(512, 610, k); y = lerp(505, 215, k); deg = lerp(28, 20, k); }
    const lifted = t > 0.7;
    const blob = lifted ? `<path d="M-44,-2 Q0,-30 44,-2 Q40,30 0,34 Q-40,30 -44,-2Z" fill="${pal.center}"/><ellipse cx="-14" cy="-6" rx="14" ry="5" fill="#fff" opacity="0.35"/>` : "";
    spoonSvg = spoon(x, y, deg, id, blob);
    if (t < 0.74) cover = pool(pal, pr);
    if (lifted) {
      const k = seg(t, 0.7, 1);
      const broke = t > 0.93;
      const bx = x - Math.sin((deg * Math.PI) / 180) * -4, byy = y + 30;
      if (!broke) {
        const w = 34 * (1 - 0.8 * k);
        strand = `<path d="M${f(500 - w)},492 C${f(500 - w * 0.4)},${f(lerp(492, byy, 0.5))} ${f(bx - w * 0.3)},${f(byy + 40)} ${f(bx - w * 0.6)},${f(byy)} L${f(bx + w * 0.6)},${f(byy)} C${f(bx + w * 0.3)},${f(byy + 40)} ${f(500 + w * 0.4)},${f(lerp(492, byy, 0.5))} ${f(500 + w)},492 Z" fill="${pal.center}"/>`;
      } else {
        const d = seg(t, 0.93, 1);
        strand = `<path d="M${f(bx - 9)},${f(byy - 4)} Q${f(bx)},${f(byy + 70 + d * 60)} ${f(bx + 9)},${f(byy - 4)} Z" fill="${pal.center}"/><circle cx="${f(bx)}" cy="${f(byy + 60 + d * 60)}" r="10" fill="${pal.center}"/>`;
      }
    }
  }

  const lid = lidO > 0
    ? `<g opacity="${f(lidO)}" transform="translate(${f(lidT * 160)} ${f(-lidT * 560)}) rotate(${f(-lidT * 22)} 500 450)">${tubLidBody(pal, id)}</g>`
    : "";

  const defs = p.defs + tubLid(pal, id) + steelDefs(id);
  const body = `${p.body}${p.rim}${p.surface}${pool(pal, pr)}${p.rimStroke}${spoonSvg}${cover}${strand}${steam(steamO, t)}${lid}`;
  return { defs, body };
}

/* ------------------------------------------------------------------ */
/* Scene: coffee pour & stir                                           */
/* ------------------------------------------------------------------ */

const MILK = "#F1E6D6";
const ESPRESSO = "#3A2214";

type DrinkState = {
  level: number;            // liquid surface y (830 = empty)
  espresso: number;         // 0..1 espresso layer amount
  mixK: number;             // 0..1 how blended
  final: string;            // blended colour
  base?: string;            // base liquid colour (milk / brew)
  foam?: number;            // foam thickness px (cold brew)
  foamColor?: string;
  swirl?: number;           // 0..1 swirl visibility
  swirlPhase?: number;
  ice: { x: number; y: number; r: number }[];
  iceO?: number;
};

const GT = 300, GB = 830, GTR = 175, GBR = 140;
const gk = (y: number) => (y - GT) / (GB - GT);
const gxl = (y: number, inset = 0) => lerp(500 - GTR, 500 - GBR, gk(y)) + inset;
const gxr = (y: number, inset = 0) => lerp(500 + GTR, 500 + GBR, gk(y)) - inset;
const grx = (y: number, inset = 0) => lerp(GTR, GBR, gk(y)) - inset;

export function glassDrink(s: DrinkState, id = "gl") {
  const inset = 14, bottom = GB - 16;
  const L = s.level;
  const ery = 26;
  const base = s.base ?? MILK;
  const e = s.espresso;
  const span = bottom - L;
  const c0 = mix(e > 0 ? ESPRESSO : base, s.final, s.mixK);
  const c1 = mix(e > 0 ? mix(ESPRESSO, base, 0.35) : base, s.final, s.mixK);
  const c2 = mix(base, s.final, s.mixK);
  const st1 = clamp((e * 0.55 * 350) / Math.max(span, 1));
  const st2 = clamp(st1 + (e * 0.9 * 350) / Math.max(span, 1));
  const defs = `<linearGradient id="${id}-liq" gradientUnits="userSpaceOnUse" x1="0" y1="${f(L)}" x2="0" y2="${bottom}"><stop offset="0" stop-color="${c0}"/><stop offset="${f(st1)}" stop-color="${c0}"/><stop offset="${f(Math.min(1, st2))}" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
  <linearGradient id="${id}-hl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="${id}-in"><path d="M${f(gxl(GT, inset))},${GT} L${f(gxl(bottom, inset))},${bottom} A${f(grx(bottom, inset))} 20 0 0 0 ${f(gxr(bottom, inset))},${bottom} L${f(gxr(GT, inset))},${GT} Z"/></clipPath>`;

  let liquid = "";
  if (L < bottom - 2) {
    liquid += `<g clip-path="url(#${id}-in)"><path d="M${f(gxl(L))},${f(L)} A${f(grx(L))} ${ery} 0 0 0 ${f(gxr(L))},${f(L)} L${f(gxr(bottom))},${bottom + 30} L${f(gxl(bottom))},${bottom + 30} Z" fill="url(#${id}-liq)"/>`;
    liquid += `<ellipse cx="500" cy="${f(L)}" rx="${f(grx(L, inset))}" ry="${ery - 4}" fill="${shade(c0, 0.12)}"/>`;
    if (s.foam) {
      const fc = s.foamColor ?? "#E9D3B5";
      liquid += `<path d="M${f(gxl(L))},${f(L)} A${f(grx(L))} ${ery} 0 0 0 ${f(gxr(L))},${f(L)} L${f(gxr(L + s.foam))},${f(L + s.foam)} A${f(grx(L + s.foam))} ${ery} 0 0 1 ${f(gxl(L + s.foam))},${f(L + s.foam)} Z" fill="${shade(fc, -0.08)}"/><ellipse cx="500" cy="${f(L)}" rx="${f(grx(L, inset))}" ry="${ery - 4}" fill="${fc}"/>`;
    }
    if (s.swirl && s.swirl > 0.01) {
      let bands = "";
      const ph = s.swirlPhase ?? 0;
      for (let k = 0; k < 5; k++) {
        const y0 = L + 40 + k * ((bottom - L - 60) / 5);
        let d = "";
        for (let x = 300; x <= 700; x += 20) {
          const y = y0 + Math.sin(x / 38 + ph + k * 1.7) * 18;
          d += (x === 300 ? "M" : " L") + `${x},${f(y)}`;
        }
        bands += `<path d="${d}" fill="none" stroke="${k % 2 ? ESPRESSO : MILK}" stroke-width="${14 - k}" stroke-linecap="round" opacity="${f(s.swirl * 0.55)}" filter="url(#blur6)"/>`;
      }
      liquid += bands;
    }
    liquid += `</g>`;
  }

  let ice = "";
  s.ice.forEach((c, i) => {
    const sz = 92;
    ice += `<g transform="translate(${f(c.x)} ${f(c.y)}) rotate(${f(c.r)})" opacity="${f(s.iceO ?? 1)}"><rect x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" rx="16" fill="#fff" fill-opacity="${c.y > L ? 0.22 : 0.4}" stroke="#fff" stroke-opacity="0.8" stroke-width="3"/><path d="M${-sz / 2 + 14},${-sz / 2 + 18} L${sz / 2 - 18},${-sz / 2 + 12}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/><rect x="${-sz / 4}" y="${-sz / 4}" width="${sz / 2}" height="${sz / 2}" rx="10" fill="#fff" opacity="${0.12 + (i % 2) * 0.08}"/></g>`;
  });

  const R = rng(21);
  let drops = "";
  for (let i = 0; i < 34; i++) {
    const y = lerp(Math.max(L, GT + 20), GB - 30, R());
    const x = lerp(gxl(y) + 10, gxr(y) - 10, R());
    if (L < GB - 20) drops += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + R() * 4)}" fill="#fff" opacity="0.4"/>`;
  }

  const back = `${shadowEllipse(500, GB + 22, GBR * 1.3, 24, 0.3)}<ellipse cx="500" cy="${GT}" rx="${GTR}" ry="30" fill="#fff" fill-opacity="0.06" stroke="#fff" stroke-opacity="0.55" stroke-width="4"/>
  <path d="M${gxl(GT)},${GT} L${gxl(GB)},${GB} A${GBR} 24 0 0 0 ${gxr(GB)},${GB} L${gxr(GT)},${GT} A${GTR} 30 0 0 1 ${gxl(GT)},${GT} Z" fill="#fff" fill-opacity="0.1"/>`;
  const front = `<path d="M${gxl(GT)},${GT} L${gxl(GB)},${GB} A${GBR} 24 0 0 0 ${gxr(GB)},${GB} L${gxr(GT)},${GT}" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="5"/>
  <path d="M${gxl(GT)},${GT} A${GTR} 30 0 0 0 ${gxr(GT)},${GT}" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="6"/>
  <ellipse cx="500" cy="${GB - 8}" rx="${GBR - 10}" ry="18" fill="#fff" opacity="0.18"/>
  <path d="M${gxl(GT, 30)},${GT + 30} L${gxl(GB, 30)},${GB - 40}" stroke="url(#${id}-hl)" stroke-width="26" stroke-linecap="round" opacity="0.8"/>
  <path d="M${gxr(GT, 36)},${GT + 50} L${gxr(GB, 32)},${GB - 60}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.35"/>${drops}`;
  return { defs, body: `${back}${liquid}${ice}${front}` };
}

const ICE_REST = [
  { x: 440, y: 745, r: 12 },
  { x: 560, y: 735, r: -18 },
  { x: 495, y: 645, r: 28 },
  { x: 585, y: 620, r: 8 },
];
const ICE_FLOAT = [30, 50, 105, 120];

export function coffeeScene(t: number, pal: Palette) {
  const id = "cf";
  const milkK = ease(seg(t, 0.18, 0.42));
  const espK = ease(seg(t, 0.42, 0.6));
  const L = lerp(GB - 16, 560, milkK) + lerp(0, 380 - 560, espK);
  const stirK = seg(t, 0.62, 0.95);
  const mixK = ease(stirK);
  const swirl = Math.sin(Math.PI * stirK);

  const ice = ICE_REST.map((c, i) => {
    const drop = easeOut(seg(t, i * 0.035, 0.1 + i * 0.035));
    let y = lerp(-140, c.y, drop);
    const floatY = L + ICE_FLOAT[i];
    if (drop >= 1 && floatY < c.y) y = floatY;
    const bob = stirK > 0 && stirK < 1 ? Math.sin(t * 60 + i) * 6 : 0;
    return { x: c.x + bob, y: y + bob * 0.5, r: c.r + (stirK > 0 ? Math.sin(t * 40 + i) * 10 : 0) };
  });

  const glass = glassDrink({ level: L, espresso: espK, mixK, final: pal.drink, swirl, swirlPhase: t * 40, ice }, id);

  let pour = "";
  const milkPour = seg(t, 0.16, 0.44);
  if (milkPour > 0 && milkPour < 1) {
    const tilt = Math.sin(Math.PI * milkPour) * 1;
    const jx = 690, jy = 120 - tilt * 30;
    pour += `<g transform="translate(${jx} ${f(jy)}) rotate(${f(-40 * tilt - 10)})"><path d="M-70,-90 L70,-90 L80,90 Q0,110 -80,90 Z" fill="#F7F4EF" stroke="#D8D2C8" stroke-width="4"/><path d="M-70,-90 L-100,-110 L-60,-80 Z" fill="#F7F4EF"/><path d="M70,-40 q60,10 40,80" fill="none" stroke="#D8D2C8" stroke-width="12"/></g>`;
    if (milkPour > 0.08 && milkPour < 0.94) pour += `<path d="M${f(jx - 92)},${f(jy - 60)} Q${f(520)},${f(jy)} 515,${f(L)}" fill="none" stroke="${MILK}" stroke-width="${f(20 * tilt + 6)}" stroke-linecap="round"/>`;
  }
  const espPour = seg(t, 0.4, 0.62);
  if (espPour > 0 && espPour < 1) {
    const tilt = Math.sin(Math.PI * espPour);
    pour += `<g transform="translate(610 ${f(150 - tilt * 20)}) rotate(${f(-70 * tilt)})"><path d="M-40,-50 L40,-50 L32,50 Q0,58 -32,50 Z" fill="#fff" fill-opacity="0.4" stroke="#fff" stroke-width="4"/><path d="M-36,-10 L36,-10 L32,50 Q0,58 -32,50 Z" fill="${ESPRESSO}"/></g>`;
    if (espPour > 0.1 && espPour < 0.92) pour += `<path d="M570,${f(130)} Q520,${f(200)} 505,${f(L)}" fill="none" stroke="${ESPRESSO}" stroke-width="${f(10 * tilt + 3)}" stroke-linecap="round"/>`;
  }

  let stir = "";
  if (t > 0.58 && t < 1) {
    const enter = ease(seg(t, 0.58, 0.66)), exit = ease(seg(t, 0.94, 1));
    const th = (t - 0.6) * 40;
    const x = 500 + Math.cos(th) * 70, yOff = (1 - enter) * -500 + exit * -600;
    const deg = -10 + Math.sin(th) * 8;
    stir = `<g transform="translate(${f(x)} ${f(L + 160 + yOff)}) rotate(${f(deg)})"><rect x="-5" y="-560" width="10" height="560" rx="5" fill="url(#${id}-steel2)"/><ellipse cx="0" cy="0" rx="16" ry="22" fill="url(#${id}-steel2)"/><circle cx="0" cy="-560" r="12" fill="url(#${id}-steel2)"/></g>`;
  }

  const defs = glass.defs + `<linearGradient id="${id}-steel2" x1="0" x2="1"><stop offset="0" stop-color="#8E939A"/><stop offset="0.5" stop-color="#F2F3F5"/><stop offset="1" stop-color="#7C8188"/></linearGradient>`;
  return { defs, body: `${glass.body}${pour}${stir}` };
}

/* ------------------------------------------------------------------ */
/* Product-only art                                                    */
/* ------------------------------------------------------------------ */

export function gooCore(pal: Palette, seed = 4) {
  const c = pal.center;
  let drips = "";
  const R = rng(seed);
  for (let i = 0; i < 5; i++) {
    const x = 410 + i * 45 + (R() - 0.5) * 16, len = 70 + R() * 130, w = 16 + R() * 10;
    drips += `<path d="M${f(x - w)},700 C${f(x - w * 0.4)},${f(720 + len * 0.5)} ${f(x - w * 0.5)},${f(700 + len)} ${f(x)},${f(700 + len)} C${f(x + w * 0.5)},${f(700 + len)} ${f(x + w * 0.4)},${f(720 + len * 0.5)} ${f(x + w)},700 Z" fill="${c}"/>`;
  }
  // thick, saggy strands that reach under the cookie halves
  let strands = "";
  for (const [y, w, sag] of [[330, 46, 70], [470, 58, 95], [610, 42, 60]]) {
    strands += `<path d="M60,${y - w / 2} Q500,${y + sag - w * 0.2} 940,${y - w / 2} L940,${y + w / 2} Q500,${y + sag + w * 0.2} 60,${y + w / 2} Z" fill="${shade(c, -0.08)}"/><path d="M80,${y - w / 3} Q500,${y + sag - w * 0.3} 920,${y - w / 3}" fill="none" stroke="${shade(c, 0.4)}" stroke-width="6" stroke-linecap="round" opacity="0.45"/>`;
  }
  return {
    defs: `<radialGradient id="goo-g" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="${shade(c, 0.28)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.35)}"/></radialGradient>`,
    body: `${strands}<path d="${blobPath(500, 500, 190, 240, seed, 0.1)}" fill="url(#goo-g)"/>${drips}<path d="M430,330 Q410,450 450,560" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity="0.28"/><circle cx="560" cy="380" r="12" fill="#fff" opacity="0.3"/>`,
  };
}

export function crunchCore(pal: Palette) {
  const R = rng(8);
  let shards = "";
  for (let i = 0; i < 30; i++) {
    const x = 330 + R() * 340, y = 260 + R() * 480;
    const s = 14 + R() * 34;
    const pts: [number, number][] = [];
    for (let k = 0; k < 4; k++) pts.push([x + (R() - 0.5) * s * 2, y + (R() - 0.5) * s * 2]);
    shards += `<polygon points="${pts.map((p) => `${f(p[0])},${f(p[1])}`).join(" ")}" fill="${shade(pal.dough, (R() - 0.5) * 0.4)}"/>`;
  }
  for (let i = 0; i < 12; i++) {
    const x = 360 + R() * 280, y = 300 + R() * 400;
    shards += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(16 + R() * 8)}" ry="${f(12 + R() * 6)}" fill="${shade(pal.chips, 0.15)}"/><ellipse cx="${f(x - 4)}" cy="${f(y - 4)}" rx="6" ry="3" fill="#fff" opacity="0.3"/>`;
  }
  return { defs: "", body: shards };
}

export function cookieWhole(pal: Palette, thin = false) {
  const { defs } = cookieDefs("cw", 500, 480, 300, pal, 7, thin);
  return { defs, body: `${shadowEllipse(500, 760, 300, 46)}<use href="#cw" xlink:href="#cw"/>` };
}

export function topDown(style: "latte" | "iced" | "coldbrew", pal: Palette) {
  const drink = pal.drink;
  let body = shadowEllipse(500, 540, 330, 330, 0.25);
  if (style === "latte") {
    body += `<ellipse cx="500" cy="500" rx="400" ry="400" fill="#F4F1EC"/><ellipse cx="500" cy="500" rx="380" ry="380" fill="#E6E0D6"/>
    <circle cx="500" cy="500" r="300" fill="#FBFAF7"/><circle cx="500" cy="500" r="262" fill="${drink}"/>
    <circle cx="500" cy="500" r="262" fill="none" stroke="${shade(drink, -0.25)}" stroke-width="18" opacity="0.6"/>
    <path d="M500,330 C640,330 650,470 500,600 C350,470 360,330 500,330 Z" fill="${pal.center}"/>
    <path d="M500,380 C590,380 600,470 500,560 C400,470 410,380 500,380 Z" fill="${drink}" opacity="0.55"/>
    <path d="M500,420 C560,420 565,480 500,530 C435,480 440,420 500,420 Z" fill="${pal.center}"/>
    <path d="M500,600 L500,690" stroke="${pal.center}" stroke-width="16" stroke-linecap="round"/>`;
  } else {
    body += `<circle cx="500" cy="500" r="330" fill="#fff" fill-opacity="0.25" stroke="#fff" stroke-width="10" stroke-opacity="0.8"/><circle cx="500" cy="500" r="305" fill="${style === "coldbrew" ? "#E9D3B5" : drink}"/>`;
    if (style === "iced") {
      for (let k = 0; k < 4; k++) {
        const a = k * 1.6;
        body += `<path d="M${f(500 + Math.cos(a) * 40)},${f(500 + Math.sin(a) * 40)} Q${f(500 + Math.cos(a + 1) * 200)},${f(500 + Math.sin(a + 1) * 200)} ${f(500 + Math.cos(a + 2.2) * 250)},${f(500 + Math.sin(a + 2.2) * 250)}" fill="none" stroke="${MILK}" stroke-width="${22 - k * 3}" stroke-linecap="round" opacity="0.75"/>`;
      }
      [[400, 400, 12], [590, 430, -20], [470, 600, 30]].forEach(([x, y, r]) => {
        body += `<rect x="${x - 55}" y="${y - 55}" width="110" height="110" rx="18" fill="#fff" fill-opacity="0.45" stroke="#fff" stroke-width="4" transform="rotate(${r} ${x} ${y})"/>`;
      });
    } else {
      const R = rng(3);
      for (let i = 0; i < 40; i++) {
        const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 260;
        body += `<circle cx="${f(500 + Math.cos(a) * d)}" cy="${f(500 + Math.sin(a) * d)}" r="${f(4 + R() * 7)}" fill="${pal.center}"/>`;
      }
      body += `<path d="M300,420 Q500,360 700,440 M290,540 Q500,480 710,560" fill="none" stroke="${shade(pal.center, -0.2)}" stroke-width="10" stroke-linecap="round"/>`;
    }
  }
  return { defs: "", body };
}

export function cappuccinoCup(pal: Palette) {
  const drink = pal.drink;
  return {
    defs: `<linearGradient id="cup-g" x1="0" x2="1"><stop offset="0" stop-color="#D9D4CC"/><stop offset="0.4" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C8C1B6"/></linearGradient>`,
    body: `${shadowEllipse(500, 800, 330, 40)}<ellipse cx="500" cy="770" rx="340" ry="70" fill="url(#cup-g)"/><ellipse cx="500" cy="758" rx="300" ry="54" fill="#EFEBE5"/>
    <path d="M700,480 C820,470 830,640 690,650" fill="none" stroke="url(#cup-g)" stroke-width="34" stroke-linecap="round"/>
    <path d="M270,420 C270,640 340,750 500,750 C660,750 730,640 730,420 Z" fill="url(#cup-g)"/>
    <ellipse cx="500" cy="420" rx="230" ry="62" fill="#F3EFE9"/><ellipse cx="500" cy="424" rx="210" ry="52" fill="${drink}"/>
    <path d="M500,392 C560,392 566,425 500,452 C434,425 440,392 500,392 Z" fill="${pal.center}"/>`,
  };
}

export function boxArt(pal: Palette, part: "whole" | "open" | "lid") {
  const kr = "#D9B88A";
  const ribbon = pal.lid ?? "#6B4329";
  const top = "200,400 690,340 820,450 330,510";
  const front = "330,510 820,450 820,640 330,700";
  const side = "200,400 330,510 330,700 200,590";
  const base = `${shadowEllipse(520, 700, 360, 50)}<polygon points="${side}" fill="${shade(kr, -0.25)}"/><polygon points="${front}" fill="${kr}"/><polygon points="330,560 820,500 820,540 330,600" fill="${ribbon}"/>`;
  const lid = `<polygon points="${top}" fill="${shade(kr, 0.12)}"/><polygon points="430,388 520,377 650,487 560,498" fill="${ribbon}"/><polygon points="200,400 330,510 330,528 200,418" fill="${shade(kr, -0.15)}"/><polygon points="330,510 820,450 820,468 330,528" fill="${shade(kr, -0.05)}"/><circle cx="510" cy="425" r="26" fill="${shade(kr, 0.35)}"/>`;
  if (part === "lid") return { defs: "", body: lid };
  if (part === "whole") return { defs: "", body: base + lid };
  let cookies = "";
  const pos: [number, number][] = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const u = (c + 0.5) / 3, v = (r + 0.5) / 2;
    const x = lerp(lerp(215, 705, u), lerp(345, 835, u), v) - 10;
    const y = lerp(lerp(402, 342, u), lerp(512, 452, u), v);
    pos.push([x, y]);
  }
  pos.forEach(([x, y], i) => {
    const R = rng(i + 30);
    let chips = "";
    for (let k = 0; k < 5; k++) chips += `<ellipse cx="${f(x + (R() - 0.5) * 80)}" cy="${f(y + (R() - 0.5) * 26)}" rx="9" ry="5" fill="${pal.chips}"/>`;
    cookies += `<ellipse cx="${f(x)}" cy="${f(y + 8)}" rx="66" ry="26" fill="${shade(pal.dough, -0.35)}"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="64" ry="25" fill="${pal.dough}"/>${chips}`;
  });
  return { defs: "", body: `${base}<polygon points="${top}" fill="${shade(kr, -0.45)}"/><polygon points="215,410 690,352 805,448 335,503" fill="${shade(kr, -0.3)}"/>${cookies}` };
}

/** Compose sub-art into a group with a transform. */
export const place = (body: string, tx: number, ty: number, s: number) => `<g transform="translate(${tx} ${ty}) scale(${s})">${body}</g>`;
