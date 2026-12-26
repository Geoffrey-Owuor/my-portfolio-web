// Clay lamps standing on the line above their parent, spread across it with a
// gap in the middle, where the hero's bot sits (unless `bot` is false). The
// flames flicker by opacity only; `paused` holds them, and reduced motion
// leaves them lit.
const LAMPS = 12;

const DiyaRow = ({ paused = false, bot = true }) => (
  <div
    aria-hidden="true"
    className="animate-hero-settle pointer-events-none absolute inset-x-0 bottom-px flex justify-between overflow-hidden"
  >
    {Array.from({ length: LAMPS }, (_, i) => (
      <svg
        key={i}
        viewBox="0 0 28 24"
        // Every other one on phones, where twelve would crowd.
        className={`h-6 w-7 shrink-0 ${i % 2 ? "hidden sm:block" : ""} ${
          bot && i === LAMPS / 2 ? "ml-20" : ""
        }`}
      >
        <path
          d="M14 2c4 5 3.5 9 0 11c-3.5-2-4-6 0-11Z"
          className="motion-safe:animate-twinkle fill-amber-500 text-amber-500 [filter:drop-shadow(0_0_3px_currentColor)]"
          style={{
            "--twinkle-to": 0.7,
            animationDelay: `${((i * 7) % 5) * -0.5}s`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
        <path
          d="M3 13h22c0 7-5 11-11 11S3 20 3 13Z"
          className="fill-orange-700"
        />
        <path d="M3 13h22l-1.5 3H4.5Z" className="fill-orange-500" />
      </svg>
    ))}
  </div>
);

export default DiyaRow;
