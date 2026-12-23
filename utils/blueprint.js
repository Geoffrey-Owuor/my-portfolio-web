// The blueprint line art behind the hero (components/Home/HeroBackdrop) and
// the social preview cards (lib/OgCard.jsx): paperwork on the left, the tidy
// tools that replace it on the right. Plain path data with no colours, so
// each user draws it in its own. Both scenes share one size; the hero's rule
// crosses at about y 121, so nothing is drawn there.
export const BLUEPRINT_SIZE = { width: 240, height: 470 };

// The grid tile: hairlines every 32px, and a small cross every 128px.
export const GRID_TILE = 128;
export const GRID_LINES = [16.5, 48.5, 80.5, 112.5]
  .map((at) => `M${at} 0V${GRID_TILE}M0 ${at}H${GRID_TILE}`)
  .join("");
export const GRID_CROSS = "M48.5 44v9M44 48.5h9";

// { d, transform, dashed, quiet }: `quiet` marks construction lines, drawn
// fainter than the objects.
export const PAPERWORK = [
  // Envelope, in the top band
  {
    d: "M0 0h56v36H0ZM0 0l28 21L56 0",
    transform: "translate(34 38) rotate(-8)",
  },
  // Setting-out mark
  { d: "M150 40v44M128 62h44", quiet: true },
  { d: "M134 62a16 16 0 1 0 32 0a16 16 0 1 0-32 0", quiet: true },
  // A form with a folded corner, and the sheet behind it
  {
    d: "M0 0h84l20 20v116H0ZM84 0v20h20M14 34h46M14 48h74M14 63h8v8h-8ZM30 67h50M14 81h8v8h-8ZM30 85h38M14 99h8v8h-8ZM30 103h46M52 124c5-10 8 4 13-2s6-6 10 0s8-2 12-2",
    transform: "translate(44 160) rotate(-5)",
  },
  {
    d: "M-4 14h-8v134h100v-8",
    transform: "translate(44 160) rotate(-5)",
    quiet: true,
  },
  // The form goes off by email, and on
  { d: "M112 306c4 16 10 24 22 32", dashed: true, quiet: true },
  {
    d: "M0 0h78v50H0ZM0 0l39 29L78 0M0 50l28-29M78 50L50 21",
    transform: "translate(112 344) rotate(6)",
  },
  { d: "M194 380c18 0 30-8 46-26", dashed: true, quiet: true },
  // Dimension line
  { d: "M40 432h140M40 427v10M180 427v10", quiet: true },
];

export const TOOLS = [
  // A flow of steps, in the top band
  {
    d: "M46 62h26M72 40v44M72 40h26M72 84h26M98 30h62v20H98ZM98 74h84v20H98ZM40 56l6 6l-6 6l-6-6Z",
  },
  // Dimension line over the app window
  { d: "M36 148h168M36 143v10M204 143v10", quiet: true },
  // App window: title bar, sidebar, rows, a button and a tick
  {
    d: "M42 164h156a6 6 0 0 1 6 6v104a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6V170a6 6 0 0 1 6-6ZM36 182h168M46 173h.01M54 173h.01M62 173h.01M80 182v98M46 196h22M46 208h16M46 220h20M94 198h94M94 214h70M94 230h82M156 252h34v14h-34ZM94 259l5 5l10-11",
  },
  // Lines down to the database and the phone
  { d: "M100 280v34M184 280v28", dashed: true, quiet: true },
  // Database
  {
    d: "M70 324a30 10 0 1 0 60 0a30 10 0 1 0-60 0v48a30 10 0 0 0 60 0v-48M70 340a30 10 0 0 0 60 0M70 356a30 10 0 0 0 60 0",
  },
  // Phone
  {
    d: "M170 308h28a5 5 0 0 1 5 5v62a5 5 0 0 1-5 5h-28a5 5 0 0 1-5-5v-62a5 5 0 0 1 5-5ZM180 315h8M173 330h22M173 340h14M173 358h22v10h-22Z",
  },
  // Setting-out arc
  { d: "M20 330a120 120 0 0 0 60 84", quiet: true },
];
