// A string of bulbs hanging from the line above it (its parent must be
// `relative`, with the line along its top edge). Each swag is a fixed width
// and the row is clipped, so it fits any width. Bulbs twinkle by opacity
// only; `paused` holds them, and reduced motion leaves them lit.
const SWAGS = 24;

// Lit bulbs read on both themes' surfaces.
const BULBS = [
  "fill-red-500 text-red-500",
  "fill-amber-500 text-amber-500",
  "fill-green-500 text-green-500",
  "fill-blue-500 text-blue-500",
];

const Bulb = ({ x, y, index, paused }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-2" y="-1" width="4" height="4" className="fill-text-muted" />
    <ellipse
      cy="7"
      rx="3.5"
      ry="5"
      className={`${BULBS[index % BULBS.length]} motion-safe:animate-twinkle [filter:drop-shadow(0_0_3px_currentColor)]`}
      style={{
        // Negative, so the string starts mid-twinkle rather than in step.
        animationDelay: `${((index * 7) % 5) * -0.5}s`,
        animationPlayState: paused ? "paused" : "running",
      }}
    />
  </g>
);

const FairyLights = ({ paused = false }) => (
  <div
    aria-hidden="true"
    className="animate-hero-settle pointer-events-none absolute inset-x-0 top-0 flex h-7 overflow-hidden"
  >
    {Array.from({ length: SWAGS }, (_, i) => (
      <svg key={i} viewBox="0 0 64 28" className="h-7 w-16 shrink-0">
        <path
          d="M0 0q32 20 64 0"
          fill="none"
          className="stroke-text-muted"
          strokeWidth="1"
        />
        <Bulb x={16} y={8} index={i * 2} paused={paused} />
        <Bulb x={46} y={9} index={i * 2 + 1} paused={paused} />
      </svg>
    ))}
  </div>
);

export default FairyLights;
