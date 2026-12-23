// A pen with an unsteady hand: turns points into SVG path data whose strokes
// bow slightly and overshoot their corners, like a notebook sketch. The
// wobble comes from the seed, so the same drawing is identical everywhere it
// is rendered.
const randomFrom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const n = (value) => Math.round(value * 10) / 10;

export const createPen = (seed) => {
  const random = randomFrom(seed);
  const wobble = (size) => (random() * 2 - 1) * size;

  const stroke = ([x1, y1], [x2, y2]) => {
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
    // Short strokes stay neat, or small details turn to noise.
    const over = length > 12 ? 0.4 + random() * 2 : 0;
    const bow = wobble(Math.min(1.6, length * 0.035));
    return [
      `M${n(x1 - ux * over)} ${n(y1 - uy * over)}`,
      `Q${n((x1 + x2) / 2 - uy * bow)} ${n((y1 + y2) / 2 + ux * bow)}`,
      `${n(x2 + ux * over)} ${n(y2 + uy * over)}`,
    ].join(" ");
  };

  // One stroke per pair of neighbouring points.
  const lines = (...points) =>
    points
      .slice(1)
      .map((point, i) => stroke(points[i], point))
      .join("");

  // A smooth line through the points.
  const curve = (...points) => {
    const p = points.map(([x, y]) => [x + wobble(0.5), y + wobble(0.5)]);
    let d = `M${n(p[0][0])} ${n(p[0][1])}`;
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, c, e] = [
        p[i - 1] ?? p[i],
        p[i],
        p[i + 1],
        p[i + 2] ?? p[i + 1],
      ];
      d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
    return d;
  };

  return {
    lines,
    curve,
    shape: (...points) => lines(...points, points[0]),
    // Part of an ellipse, in turns from the right, clockwise on screen. A full
    // one runs a little past where it began.
    arc: (cx, cy, rx, ry, from = 0, to = 1.04) => {
      const steps = Math.max(4, Math.round((to - from) * 12));
      return curve(
        ...Array.from({ length: steps + 1 }, (_, i) => {
          const angle = (from + ((to - from) * i) / steps) * Math.PI * 2;
          return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry];
        }),
      );
    },
  };
};
