/**
 * Scroll-story scenes. Each scene is a pinned section whose canvas scrubs
 * through a frame sequence at public/sequences/<id>/{desktop,mobile}/NNNN.webp
 * (described by public/sequences/<id>/manifest.json).
 *
 * Steps divide the scene's scroll distance evenly; each step swaps the copy
 * on the left and tweens the background colour. Footage carries its own
 * studio backdrop, so step 1 matches it exactly and later steps only deepen
 * within the same colour family (a big jump shows the feathered edge).
 */

export type SceneStep = {
  /** Short name of this beat, shown above the caption ("Snap"). */
  label: string;
  body: string;
  bg: string;
  /** Text colour scheme for this step's background. */
  tone: "dark" | "light";
  cta?: { label: string; action: "add" | "link"; target: string }[];
};

export type Scene = {
  id: "tub" | "break" | "coffee";
  /**
   * One headline for the whole scene, in two voices (light italic lead-in,
   * heavy line). It stays put while you scroll; only the step caption under
   * it changes, so there is one moving thing to follow: the footage.
   */
  eyebrow: string;
  title: [lead: string, bold: string];
  /** Scroll length in viewport heights. */
  length: number;
  overlay?: "drip" | "swirl";
  /**
   * Phones get no scroll animation: each scene is a plain section showing
   * the headline, this step's caption, and a still
   * (public/sequences/<id>/still.webp).
   */
  mobileStep: number;
  steps: SceneStep[];
};

export const scenes: Scene[] = [
  {
    id: "tub",
    eyebrow: "Baked fresh this morning",
    title: ["Dip into the", "gooey centre."],
    mobileStep: 0,
    length: 3.2,
    steps: [
      {
        label: "Lid off, spoon in",
        body: "Warm cookie tubs with a molten chocolate core.",
        bg: "#F4E5D3",
        tone: "dark",
        cta: [
          { label: "Order a tub", action: "add", target: "gooey-chocolate-cookie-tub" },
          { label: "See the menu", action: "link", target: "#menu" },
        ],
      },
      {
        label: "Crisp edge, soft middle",
        body: "Baked deep so the edges turn golden while the heart stays a pool of melted dark chocolate.",
        bg: "#EEDCC6",
        tone: "dark",
      },
      {
        label: "The first scoop",
        body: "Every tub comes with spoons. Thirty seconds of warmth brings it right back to molten.",
        bg: "#E4CBAE",
        tone: "dark",
        cta: [{ label: "Add a tub · $14", action: "add", target: "gooey-chocolate-cookie-tub" }],
      },
    ],
  },
  {
    id: "break",
    eyebrow: "The Molten Classic",
    title: ["Made to", "break."],
    mobileStep: 2,
    length: 3,
    overlay: "drip",
    steps: [
      {
        label: "Rested for 48 hours",
        body: "Brown butter, two chocolates and a dough that rests two days before it bakes.",
        bg: "#B2683C",
        tone: "light",
      },
      {
        label: "Snap",
        body: "The edge snaps clean, and the centre doesn’t.",
        bg: "#97552F",
        tone: "light",
      },
      {
        label: "Pull apart",
        body: "A ganache core that stretches into long, glossy strands.",
        bg: "#7A4325",
        tone: "light",
        cta: [{ label: "Add a Molten Classic · $4.50", action: "add", target: "molten-classic" }],
      },
    ],
  },
  {
    id: "coffee",
    eyebrow: "Something to dunk into",
    title: ["Pour it,", "stir it slow."],
    mobileStep: 2,
    length: 3.2,
    overlay: "swirl",
    steps: [
      {
        label: "Over ice",
        body: "Cold milk, clear ice, and a double shot of our house espresso.",
        bg: "#230C06",
        tone: "light",
      },
      {
        label: "Caramel ribbons",
        body: "Brown-sugar syrup folds through the espresso and milk as you stir.",
        bg: "#331509",
        tone: "light",
      },
      {
        label: "Cookie + coffee combo",
        body: "Any molten cookie with a Brown Sugar Iced Latte: $9, saving $1.",
        bg: "#45200F",
        tone: "light",
        cta: [
          { label: "Add the combo · $9", action: "add", target: "cookie-coffee-combo" },
          { label: "Browse coffee", action: "link", target: "/menu#coffee" },
        ],
      },
    ],
  },
];
