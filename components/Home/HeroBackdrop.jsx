import {
  PAPERWORK,
  SIDE_SIZE,
  SKYLINE,
  SKYLINE_SIZE,
  TOOLS,
} from "@/utils/heroArt";

const Drawing = ({ shapes, viewBox, size, className }) => (
  <svg
    viewBox={viewBox}
    width={size.width}
    height={size.height}
    fill="none"
    strokeWidth="1.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`stroke-rail-node absolute opacity-65 dark:opacity-100 ${className}`}
  >
    {shapes.map(({ d, transform, solid, quiet }) => (
      <path
        key={d}
        d={d}
        transform={transform}
        className={solid ? "fill-surface stroke-none" : undefined}
        opacity={quiet ? 0.6 : undefined}
      />
    ))}
  </svg>
);

const SIDE_BOX = `0 0 ${SIDE_SIZE.width} ${SIDE_SIZE.height}`;

/**
 * The hero's background, sketched by hand (utils/heroArt.js): Nairobi's
 * skyline standing on the closing band, behind the bot, and in the space
 * either side of the text (from xl, where there is any) paperwork on the left
 * and the tools that replace it on the right. Narrow screens see the middle
 * of the skyline. It never moves, and sits below the festive effects.
 */
const HeroBackdrop = () => (
  <div
    aria-hidden="true"
    // Stops at the closing band's top line (SectionBand is h-4).
    className="inset-x-rails pointer-events-none absolute inset-x-0 top-0 bottom-4 -z-20 overflow-hidden"
  >
    <Drawing
      shapes={SKYLINE}
      viewBox={`${-SKYLINE_SIZE.width / 2} ${-SKYLINE_SIZE.height} ${SKYLINE_SIZE.width} ${SKYLINE_SIZE.height}`}
      size={SKYLINE_SIZE}
      className="bottom-0 left-1/2 max-w-none -translate-x-1/2"
    />
    <Drawing
      shapes={PAPERWORK}
      viewBox={SIDE_BOX}
      size={SIDE_SIZE}
      className="top-0 left-0 hidden xl:block"
    />
    <Drawing
      shapes={TOOLS}
      viewBox={SIDE_BOX}
      size={SIDE_SIZE}
      className="top-0 right-0 hidden xl:block"
    />
  </div>
);

export default HeroBackdrop;
