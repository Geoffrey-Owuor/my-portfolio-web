// How each festive effect is drawn (names and dates: utils/festivities.js).
//
//   motion     : "fall" runs until stopped; "burst" and "fireworks" play once
//                and end within 5 seconds, so they need no pause control
//                (WCAG 2.2.2). None for an effect that's all decoration.
//   stillAt    : the second a still frame is taken at
//   decoration : "lights" (FairyLights) or "hat" (on HeroBot)
//
// Colours are per theme: what shows on a dark page disappears on a white one.

const circle = (ctx, size, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
  ctx.fill();
};

const flake = (ctx, size, color) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, size * 0.09);
  ctx.lineCap = "round";
  ctx.beginPath();
  const r = size / 2;
  for (let arm = 0; arm < 6; arm += 1) {
    const angle = (arm * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);
    // A short barb either side, partway along the arm.
    for (const turn of [-0.7, 0.7]) {
      ctx.moveTo(cos * r * 0.55, sin * r * 0.55);
      ctx.lineTo(
        cos * r * 0.55 + Math.cos(angle + turn) * r * 0.32,
        sin * r * 0.55 + Math.sin(angle + turn) * r * 0.32,
      );
    }
  }
  ctx.stroke();
};

const star = (ctx, size, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const r = point % 2 ? size * 0.22 : size / 2;
    const angle = (point * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
};

const ornament = (ctx, size, color) => {
  const r = size * 0.42;
  ctx.fillStyle = "#d4a017";
  ctx.fillRect(-size * 0.1, -size / 2, size * 0.2, size * 0.16);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, size * 0.08, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgb(255 255 255 / 0.45)";
  ctx.beginPath();
  ctx.arc(-r * 0.35, -r * 0.2, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
};

const strip = (ctx, size, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(-size / 2, -size / 4, size, size / 2);
};

// The flag's bands: black, red and green, edged in white. The outline keeps
// the black readable on a dark page and the white on a light one.
const flagRibbon = (ctx, size) => {
  const width = size * 1.7;
  const height = size;
  const bands = [
    ["#000000", 0.3],
    ["#ffffff", 0.05],
    ["#bb1e10", 0.3],
    ["#ffffff", 0.05],
    ["#00843d", 0.3],
  ];
  let y = -height / 2;
  for (const [color, share] of bands) {
    ctx.fillStyle = color;
    ctx.fillRect(-width / 2, y, width, height * share);
    y += height * share;
  }
  ctx.strokeStyle = "rgb(128 128 128 / 0.6)";
  ctx.lineWidth = 0.5;
  ctx.strokeRect(-width / 2, -height / 2, width, height);
};

export const EFFECTS = {
  snow: {
    motion: "fall",
    stillAt: 3,
    kinds: [
      {
        share: 0.7,
        draw: circle,
        size: [2, 5],
        speed: [16, 42],
        alpha: [0.35, 0.8],
        colors: { light: ["#94a3b8", "#a5b8d0"], dark: ["#ffffff", "#dbeafe"] },
      },
      {
        share: 0.3,
        draw: flake,
        size: [9, 16],
        speed: [26, 54],
        alpha: [0.4, 0.75],
        colors: { light: ["#7f9cc4", "#94a3b8"], dark: ["#e0f2fe", "#bfdbfe"] },
      },
    ],
  },

  kenya: {
    motion: "burst",
    duration: 4.8,
    stillAt: 0.75,
    kinds: [
      {
        share: 0.45,
        draw: flagRibbon,
        size: [10, 14],
        alpha: [0.95, 1],
        colors: { light: ["#000000"], dark: ["#000000"] },
      },
      {
        share: 0.55,
        draw: strip,
        size: [7, 11],
        alpha: [0.85, 1],
        colors: {
          light: ["#bb1e10", "#00843d", "#111827"],
          dark: ["#ef4444", "#22c55e", "#f9fafb"],
        },
      },
    ],
  },

  lights: { decoration: "lights" },

  christmas: {
    motion: "fall",
    decoration: "hat",
    stillAt: 3,
    kinds: [
      {
        share: 0.4,
        draw: circle,
        size: [2, 4],
        speed: [16, 36],
        alpha: [0.35, 0.75],
        colors: { light: ["#94a3b8"], dark: ["#ffffff"] },
      },
      {
        share: 0.3,
        draw: ornament,
        size: [12, 18],
        speed: [24, 46],
        alpha: [0.75, 0.95],
        colors: {
          light: ["#c81e1e", "#15803d", "#b45309"],
          dark: ["#ef4444", "#22c55e", "#f59e0b"],
        },
      },
      {
        share: 0.3,
        draw: star,
        size: [9, 15],
        speed: [20, 40],
        alpha: [0.6, 0.9],
        colors: {
          light: ["#d97706", "#ca8a04"],
          dark: ["#fcd34d", "#fde68a"],
        },
      },
    ],
  },

  fireworks: {
    motion: "fireworks",
    duration: 4.8,
    stillAt: 1.55,
    // When each rocket launches. At most two bursts a second, well under the
    // three flashes a second that can trigger seizures.
    launches: [0, 0.5, 1, 1.5, 2, 2.5],
    colors: {
      light: ["#2563eb", "#db2777", "#d97706", "#059669", "#7c3aed"],
      dark: ["#93c5fd", "#f9a8d4", "#fcd34d", "#6ee7b7", "#c4b5fd"],
    },
  },
};
