import {
  BLUEPRINT_SIZE,
  GRID_CROSS,
  GRID_LINES,
  GRID_TILE,
  PAPERWORK,
  TOOLS,
} from "@/utils/blueprint";

const Scene = ({ shapes, className }) => (
  <svg
    viewBox={`0 0 ${BLUEPRINT_SIZE.width} ${BLUEPRINT_SIZE.height}`}
    width={BLUEPRINT_SIZE.width}
    height={BLUEPRINT_SIZE.height}
    fill="none"
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`stroke-rail-node absolute top-0 hidden opacity-65 xl:block dark:opacity-100 ${className}`}
  >
    {shapes.map(({ d, transform, dashed, quiet }) => (
      <path
        key={d}
        d={d}
        transform={transform}
        strokeDasharray={dashed ? "3 5" : undefined}
        opacity={quiet ? 0.55 : undefined}
      />
    ))}
  </svg>
);

/**
 * The hero's background: a drafting grid that clears behind the text, with
 * line drawings in the space either side of it (from xl, where there is
 * any): paperwork on the left, the tools that replace it on the right. It
 * never moves, and sits below the festive effects.
 */
const HeroBackdrop = () => (
  <div
    aria-hidden="true"
    className="inset-x-rails pointer-events-none absolute inset-x-0 inset-y-0 -z-20 overflow-hidden"
  >
    <svg className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_center,transparent_35%,black_85%)]">
      <defs>
        <pattern
          id="hero-grid"
          width={GRID_TILE}
          height={GRID_TILE}
          patternUnits="userSpaceOnUse"
        >
          <path d={GRID_LINES} className="stroke-border-rule" opacity="0.6" />
          {/* On phones the text fills the width, so they'd land on words. */}
          <path d={GRID_CROSS} className="stroke-rail-node hidden md:block" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hero-grid)" />
    </svg>
    <Scene
      shapes={PAPERWORK}
      className="left-0 [mask-image:linear-gradient(to_right,black_65%,transparent)]"
    />
    <Scene
      shapes={TOOLS}
      className="right-0 [mask-image:linear-gradient(to_left,black_65%,transparent)]"
    />
  </div>
);

export default HeroBackdrop;
