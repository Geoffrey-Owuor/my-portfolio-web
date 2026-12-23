import { useId } from "react";
import {
  Braces,
  CodeXml,
  Hash,
  Highlighter,
  Library,
  Send,
  Signature,
  Terminal,
  UserRound,
} from "lucide-react";

// Decorative tile of the blog form's own icons mixed with code icons, repeated
// with an SVG <pattern>. Icons draw in currentColor, so colour and opacity
// come from the className (theme tokens).
const TILE = 200;
const ICON = 22;

// Hand-placed (x, y, rotation) so the repeat doesn't look like a grid.
const ICONS = [
  [Highlighter, 14, 18, -12],
  [CodeXml, 88, 8, 8],
  [UserRound, 156, 30, -6],
  [Braces, 40, 82, 14],
  [Signature, 118, 74, -10],
  [Terminal, 172, 108, 6],
  [Library, 10, 146, 8],
  [Hash, 82, 150, -14],
  [Send, 148, 162, 10],
];

// How far to shift the tile for a given text (FNV-1a): the same text always
// lands on the same spot, on the server and in the browser.
const shiftFor = (seed) => {
  if (!seed) return { x: 0, y: 0 };
  let hash = 0x811c9dc5;
  for (const char of seed) {
    hash = Math.imul(hash ^ char.codePointAt(0), 0x01000193) >>> 0;
  }
  return { x: hash % TILE, y: (hash >>> 16) % TILE };
};

// The bare pattern, filling its positioned parent: for small frames, like the
// placeholder of a card without an image. An <svg> alone, so it can sit inside
// a paragraph. `seed` (a slug, say) shifts the icons, so frames side by side
// don't look the same.
export function IconTiles({ seed, className = "" }) {
  // useId output contains characters (":" / "«»") that aren't safe in url(#…).
  const id = `icon-pattern-${useId().replace(/[^\w-]/g, "")}`;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`absolute inset-0 h-full w-full ${className}`}
    >
      <defs>
        <pattern
          id={id}
          {...shiftFor(seed)}
          width={TILE}
          height={TILE}
          patternUnits="userSpaceOnUse"
        >
          {ICONS.map(([Icon, x, y, rotate], i) => (
            <g
              key={i}
              transform={`rotate(${rotate} ${x + ICON / 2} ${y + ICON / 2})`}
            >
              <Icon x={x} y={y} width={ICON} height={ICON} strokeWidth={1.5} />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// The pattern as a quiet page backdrop. The radial mask fades it out towards
// the edges so it doesn't read as wallpaper, and keeps it solid well past a
// centred card, so it shows in the gutters around one. Place it inside a
// full-width `relative isolate` wrapper; it fills that wrapper and sits behind
// its content. From lg up it fills only the space between the page rails
// (`inset-x-rails`).
export default function IconPattern({
  className = "text-text-muted opacity-[0.12]",
}) {
  return (
    <div
      aria-hidden="true"
      className={`inset-x-rails pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_70%_at_50%_40%,black_45%,transparent_100%)] ${className}`}
    >
      <IconTiles />
    </div>
  );
}
