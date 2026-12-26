import { createPen } from "./pen.js";

// The sketches behind the hero (components/Home/HeroBackdrop) and on the
// social preview cards (lib/OgCard.jsx), with no colours, so each user draws
// them in its own. A drawing is a list of { d, solid, quiet, transform }:
// `solid` is an outline filled with the page's colour, so what's drawn before
// it doesn't show through; `quiet` lines are fainter.

const path = (points) => `M${points.map((p) => p.join(" ")).join("L")}Z`;

// ---- Nairobi, standing on y = 0, with x = 0 in the middle ----------------
// The middle is left open for the bot. Within 340 of it nothing is taller
// than about 75, which keeps clear of the text above on every screen; the
// tall towers stand further out.
export const SKYLINE_SIZE = { width: 1200, height: 130 };

const city = createPen(254);

// `outline` runs from one foot of the building to the other.
const building = (outline, ...details) => [
  { d: path(outline), solid: true },
  { d: city.lines(...outline) },
  ...(details.length > 0 ? [{ d: details.join(""), quiet: true }] : []),
];

const block = (x, width, height, ...details) =>
  building(
    [
      [x, 0],
      [x, -height],
      [x + width, -height],
      [x + width, 0],
    ],
    ...details,
  );

const floors = (x1, x2, top, bottom, gap) => {
  let d = "";
  for (let y = top; y >= bottom; y -= gap) {
    d += city.lines([x1, -y], [x2, -y]);
  }
  return d;
};

const uprights = (xs, top, bottom = 4) =>
  xs.map((x) => city.lines([x, -bottom], [x, -top])).join("");

// Rows of short window marks.
const windows = (xs, ys) =>
  ys.flatMap((y) => xs.map((x) => city.lines([x, -y], [x, -y - 4]))).join("");

// The flat-topped tree of the plains.
const acacia = (x, height, spread) => {
  const y = (share) => -height * share;
  const at = (share) => x + spread * share;
  return [
    {
      d:
        city.curve([x, 0], [x + 1, y(0.3)], [x - 1, y(0.55)]) +
        city.curve(
          [x - 1, y(0.55)],
          [at(-0.25), y(0.72)],
          [at(-0.55), y(0.82)],
        ) +
        city.curve([x, y(0.45)], [at(0.25), y(0.68)], [at(0.6), y(0.82)]) +
        city.curve([x - 1, y(0.55)], [at(0.02), y(0.84)]) +
        city.curve(
          [at(-1), y(0.8)],
          [at(-0.7), y(0.94)],
          [at(-0.2), y(1)],
          [at(0.4), y(0.98)],
          [at(0.85), y(0.9)],
          [at(1), y(0.79)],
          [at(0.5), y(0.83)],
          [at(0), y(0.79)],
          [at(-0.55), y(0.84)],
          [at(-1), y(0.8)],
        ),
    },
  ];
};

// A matatu, facing left, with a roof rack, side
// windows and a stripe. Its own pen, so it can go without redrawing the city.
const matatu = (x) => {
  const van = createPen(14);
  const at = (...points) => points.map(([dx, y]) => [x + dx, y]);
  const body = at([0, -3], [0, -9], [5, -11], [10, -20], [38, -20], [38, -3]);
  const wheel = (dx) => [
    {
      d: path(at([dx - 3, 0], [dx - 3, -6], [dx + 3, -6], [dx + 3, 0])),
      solid: true,
    },
    { d: van.arc(x + dx, -3, 3, 3) },
  ];
  return [
    { d: path(body), solid: true },
    { d: van.shape(...body) },
    {
      d:
        van.lines(...at([8, -12], [12, -17], [35, -17], [35, -12], [8, -12])) +
        [18, 26].map((dx) => van.lines(...at([dx, -17], [dx, -12]))).join("") +
        van.lines(...at([1, -8], [37, -8])) +
        van.lines(...at([15, -20], [15, -23], [34, -23], [34, -20])),
      quiet: true,
    },
    ...wheel(9),
    ...wheel(30),
  ];
};

export const SKYLINE = [
  // The Ngong Hills' knuckles, and the plains
  {
    d:
      city.curve(
        [-604, -34],
        [-560, -52],
        [-525, -44],
        [-478, -68],
        [-440, -55],
        [-385, -76],
        [-335, -56],
        [-285, -66],
        [-235, -42],
        [-170, -24],
        [-90, -10],
        [-50, -4],
      ) + city.curve([52, -4], [180, -14], [330, -22], [470, -17], [604, -24]),
    quiet: true,
  },
  ...acacia(-556, 44, 27),
  ...acacia(-512, 27, 17),
  ...block(-484, 40, 46, windows([-476, -468, -460, -452], [12, 24, 36])),
  // Times Tower
  ...building(
    [
      [-430, 0],
      [-430, -92],
      [-424, -92],
      [-424, -103],
      [-402, -103],
      [-402, -92],
      [-396, -92],
      [-396, 0],
    ],
    uprights([-421, -413, -405], 90),
    floors(-429, -397, 78, 14, 16),
    city.lines([-413, -103], [-413, -120]),
  ),
  // Teleposta Towers
  ...block(-376, 17, 72, floors(-375, -360, 64, 8, 8)),
  ...block(-354, 15, 60, floors(-353, -340, 52, 8, 8)),
  ...block(-324, 42, 36, windows([-315, -306, -297, -289], [10, 22])),
  ...block(-272, 26, 53, uprights([-265, -259, -253], 49)),
  ...block(-232, 46, 29, floors(-230, -188, 20, 10, 10)),
  // KICC: the round tower under its disc, and the cone of the amphitheatre
  ...building(
    [
      [-147, 0],
      [-147, -54],
      [-152, -58],
      [-152, -63],
      [-144, -65],
      [-142, -70],
      [-126, -70],
      [-124, -65],
      [-116, -63],
      [-116, -58],
      [-121, -54],
      [-121, 0],
    ],
    uprights([-141, -134, -127], 53),
    city.lines([-151, -59], [-117, -59]),
    city.lines([-134, -70], [-134, -77]),
  ),
  ...building(
    [
      [-107, 0],
      [-113, -13],
      [-98, -29],
      [-83, -13],
      [-89, 0],
    ],
    city.lines([-98, -28], [-102, -1]),
    city.lines([-98, -28], [-94, -1]),
  ),
  ...acacia(74, 37, 21),
  ...acacia(113, 23, 14),
  ...block(172, 34, 38, windows([180, 188, 197], [10, 24])),
  ...building(
    [
      [214, 0],
      [214, -46],
      [220, -46],
      [220, -56],
      [236, -56],
      [236, -46],
      [242, -46],
      [242, 0],
    ],
    uprights([222, 228, 234], 44),
  ),
  ...block(254, 42, 27, floors(256, 294, 18, 9, 9)),
  // I&M Building, with its slanted top
  ...building(
    [
      [308, 0],
      [308, -58],
      [340, -73],
      [340, 0],
    ],
    floors(309, 339, 52, 8, 11),
    uprights([324], 62),
  ),
  // UAP Old Mutual Tower
  ...building(
    [
      [378, 0],
      [378, -88],
      [385, -100],
      [396, -110],
      [407, -100],
      [414, -88],
      [414, 0],
    ],
    uprights([387, 396, 405], 96),
    floors(379, 413, 88, 88, 1),
    city.lines([396, -110], [396, -121]),
  ),
  // Britam Tower, narrowing to the three turbines on its roof
  ...building(
    [
      [438, 0],
      [440, -46],
      [452, -112],
      [470, -106],
      [480, -46],
      [482, 0],
    ],
    city.lines([460, -2], [461, -108]),
    floors(442, 479, 46, 10, 12),
    [454, 461, 468].map((x) => city.lines([x, -109], [x, -119])).join(""),
  ),
  ...block(494, 32, 41, windows([502, 510, 518], [10, 24])),
  // Parked under the acacias, beside the bot
  ...matatu(78),
];

// ---- Either side of the hero's text: paperwork, and what replaces it -----
// Both share one size.
export const SIDE_SIZE = { width: 240, height: 320 };

const left = createPen(7);
const right = createPen(21);

export const PAPERWORK = [
  {
    d:
      left.shape([0, 0], [60, 0], [60, 38], [0, 38]) +
      left.lines([0, 0], [30, 22], [60, 0]),
    transform: "translate(66 44) rotate(-8)",
  },
  // A form: ticked boxes, a signature, and another sheet under it
  {
    d:
      left.lines([-4, 10], [-10, 11], [-10, 142], [92, 143], [92, 137]) +
      left.lines([14, 34], [58, 34]),
    transform: "translate(48 160) rotate(-5)",
    quiet: true,
  },
  {
    d:
      left.lines([84, 0], [0, 0], [0, 134], [104, 134], [104, 20], [84, 0]) +
      left.lines([84, 0], [84, 20], [104, 20]) +
      left.lines([14, 20], [52, 20]) +
      [50, 68, 86]
        .map(
          (y) =>
            left.shape([14, y], [23, y], [23, y + 9], [14, y + 9]) +
            left.lines([32, y + 5], [y === 68 ? 74 : 86, y + 5]),
        )
        .join("") +
      left.lines([15, 54], [18, 58], [26, 46]) +
      left.lines([15, 72], [18, 76], [26, 64]) +
      left.curve(
        [48, 120],
        [54, 110],
        [57, 122],
        [64, 113],
        [68, 121],
        [76, 114],
        [90, 117],
      ),
    transform: "translate(48 160) rotate(-5)",
  },
];

export const TOOLS = [
  // Database
  {
    d:
      right.arc(150, 46, 26, 8) +
      right.lines([124, 46], [124, 90]) +
      right.lines([176, 46], [176, 90]) +
      [61, 76, 90].map((y) => right.arc(150, y, 26, 8, 0, 0.5)).join(""),
  },
  // An app: title bar, sidebar, rows, a tick and a button
  {
    d:
      right.shape([40, 164], [208, 164], [208, 284], [40, 284]) +
      right.lines([40, 182], [208, 182]) +
      [50, 58, 66].map((x) => right.arc(x, 173, 1.6, 1.6)).join("") +
      right.lines([98, 260], [103, 266], [114, 252]) +
      right.shape([160, 252], [196, 252], [196, 267], [160, 267]),
  },
  {
    d:
      right.lines([84, 182], [84, 284]) +
      [198, 211, 224]
        .map((y, i) => right.lines([50, y], [74 - i * 5, y]))
        .join("") +
      [200, 217, 234]
        .map((y, i) => right.lines([98, y], [194 - i * 16, y]))
        .join(""),
    quiet: true,
  },
];
