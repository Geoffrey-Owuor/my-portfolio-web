// How each festive effect is drawn (names and dates: utils/festivities.js).
//
//   motion     : "fall", "rise", "drift" and "twinkle" run until stopped;
//                "burst" and "fireworks" play once and end within 5 seconds,
//                so they need no pause control (WCAG 2.2.2). None for an
//                effect that's all decoration.
//   stillAt    : the second a still frame is taken at
//   decoration : what dresses the hero's edges: "lights" hang from
//                its top, "diyas" stand on its closing band
//                (RuleDecoration)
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

const heart = (ctx, size, color) => {
  const r = size / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 1.7, -r * 0.2, -r * 0.8, -r * 1.3, 0, -r * 0.4);
  ctx.bezierCurveTo(r * 0.8, -r * 1.3, r * 1.7, -r * 0.2, 0, r * 0.9);
  ctx.fill();
};

const egg = (ctx, size, color) => {
  const r = size / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.7, -r, r * 1.1, r, 0, r);
  ctx.bezierCurveTo(-r * 1.1, r, -r * 0.7, -r, 0, -r);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(-r, -r, size, size);
  ctx.fillStyle = "rgb(255 255 255 / 0.6)";
  ctx.fillRect(-r, -r * 0.25, size, r * 0.2);
  ctx.fillRect(-r, r * 0.25, size, r * 0.2);
  ctx.restore();
};

const petal = (ctx, size, color) => {
  const r = size / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r, 0, 0, r);
  ctx.quadraticCurveTo(-r * 0.6, 0, 0, -r);
  ctx.fill();
};

const bat = (ctx, size, color) => {
  const u = size / 20;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-1.8 * u, -4 * u);
  ctx.lineTo(-0.7 * u, -2.6 * u);
  ctx.lineTo(0.7 * u, -2.6 * u);
  ctx.lineTo(1.8 * u, -4 * u);
  ctx.lineTo(2.4 * u, -1.5 * u);
  ctx.quadraticCurveTo(6 * u, -5 * u, 10 * u, -3 * u);
  ctx.quadraticCurveTo(8 * u, 0, 8 * u, 3 * u);
  ctx.quadraticCurveTo(5.5 * u, 1 * u, 4 * u, 3 * u);
  ctx.quadraticCurveTo(2 * u, 2 * u, 0, 5 * u);
  ctx.quadraticCurveTo(-2 * u, 2 * u, -4 * u, 3 * u);
  ctx.quadraticCurveTo(-5.5 * u, 1 * u, -8 * u, 3 * u);
  ctx.quadraticCurveTo(-8 * u, 0, -10 * u, -3 * u);
  ctx.quadraticCurveTo(-6 * u, -5 * u, -2.4 * u, -1.5 * u);
  ctx.closePath();
  ctx.fill();
};

const glyph = (ctx, size, color, text) => {
  ctx.fillStyle = color;
  ctx.font = `600 ${size}px ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
};

// Between an outer circle and a smaller one set to its right.
const crescent = (ctx, size, color) => {
  const r = size / 2;
  const theta = 0.7;
  const offset = 0.45 * r;
  const dx = Math.cos(theta) * r - offset;
  const dy = Math.sin(theta) * r;
  const inner = Math.atan2(dy, dx);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r, theta, Math.PI * 2 - theta);
  ctx.arc(offset, 0, Math.hypot(dx, dy), -inner, inner, true);
  ctx.closePath();
  ctx.fill();
};

const lantern = (ctx, size, color) => {
  const r = size / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ribs, then the gold caps and tassel.
  ctx.strokeStyle = "rgb(0 0 0 / 0.2)";
  ctx.lineWidth = Math.max(0.75, size * 0.04);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.5, r * 0.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#eab308";
  ctx.fillRect(-r * 0.4, -r * 0.95, r * 0.8, r * 0.22);
  ctx.fillRect(-r * 0.4, r * 0.73, r * 0.8, r * 0.22);
  ctx.fillRect(-r * 0.05, r * 0.95, r * 0.1, r * 0.6);
  ctx.fillRect(-r * 0.12, r * 1.2, r * 0.24, r * 0.4);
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

  hearts: {
    motion: "rise",
    density: 0.6,
    stillAt: 3,
    kinds: [
      {
        share: 1,
        draw: heart,
        upright: true,
        size: [9, 20],
        speed: [18, 46],
        alpha: [0.35, 0.8],
        colors: {
          light: ["#e11d48", "#f43f5e", "#db2777"],
          dark: ["#fb7185", "#f472b6", "#fda4af"],
        },
      },
    ],
  },

  easter: {
    motion: "fall",
    density: 0.7,
    stillAt: 3,
    kinds: [
      {
        share: 0.45,
        draw: egg,
        upright: true,
        size: [13, 20],
        speed: [20, 40],
        alpha: [0.75, 0.95],
        colors: {
          light: ["#a78bfa", "#f472b6", "#34d399", "#fbbf24"],
          dark: ["#c4b5fd", "#f9a8d4", "#6ee7b7", "#fde68a"],
        },
      },
      {
        share: 0.55,
        draw: petal,
        sway: 22,
        size: [8, 13],
        speed: [18, 36],
        alpha: [0.5, 0.85],
        colors: {
          light: ["#f472b6", "#c084fc"],
          dark: ["#fbcfe8", "#ddd6fe"],
        },
      },
    ],
  },

  code: {
    motion: "burst",
    duration: 4.8,
    stillAt: 0.75,
    kinds: [
      {
        share: 1,
        draw: glyph,
        upright: true,
        texts: ["{ }", "</>", ";", "=>", "[ ]", "&&", "( )", "#", "0", "1"],
        size: [13, 20],
        alpha: [0.75, 1],
        colors: {
          light: ["#2563eb", "#db2777", "#7c3aed", "#0e7490"],
          dark: ["#93c5fd", "#f9a8d4", "#c4b5fd", "#67e8f9"],
        },
      },
    ],
  },

  jacaranda: {
    motion: "fall",
    density: 0.8,
    stillAt: 3,
    kinds: [
      {
        share: 1,
        draw: petal,
        sway: 26,
        size: [9, 17],
        speed: [18, 42],
        alpha: [0.5, 0.9],
        colors: {
          light: ["#7c3aed", "#8b5cf6", "#9333ea"],
          dark: ["#a78bfa", "#c4b5fd", "#c084fc"],
        },
      },
    ],
  },

  halloween: {
    motion: "drift",
    density: 0.3,
    stillAt: 2,
    kinds: [
      {
        share: 1,
        draw: bat,
        upright: true,
        sway: 14,
        size: [18, 34],
        speed: [30, 70],
        alpha: [0.5, 0.85],
        colors: {
          light: ["#1f2937", "#581c87"],
          dark: ["#a78bfa", "#fb923c", "#9ca3af"],
        },
      },
    ],
  },

  confetti: {
    motion: "burst",
    duration: 4.8,
    stillAt: 0.75,
    kinds: [
      {
        share: 0.7,
        draw: strip,
        size: [8, 13],
        alpha: [0.85, 1],
        colors: {
          light: ["#2563eb", "#db2777", "#d97706", "#059669", "#7c3aed"],
          dark: ["#60a5fa", "#f472b6", "#fbbf24", "#34d399", "#a78bfa"],
        },
      },
      {
        share: 0.3,
        draw: circle,
        size: [6, 9],
        alpha: [0.85, 1],
        colors: {
          light: ["#2563eb", "#db2777", "#d97706"],
          dark: ["#60a5fa", "#f472b6", "#fbbf24"],
        },
      },
    ],
  },

  diyas: {
    motion: "rise",
    decoration: "diyas",
    density: 0.7,
    stillAt: 3,
    kinds: [
      {
        share: 1,
        draw: circle,
        size: [2, 5],
        speed: [16, 40],
        alpha: [0.4, 0.9],
        colors: {
          light: ["#d97706", "#ea580c"],
          dark: ["#fcd34d", "#fdba74"],
        },
      },
    ],
  },

  crescent: {
    motion: "twinkle",
    density: 0.7,
    stillAt: 1,
    kinds: [
      {
        share: 0.2,
        draw: crescent,
        upright: true,
        size: [16, 26],
        alpha: [0.6, 0.9],
        colors: {
          light: ["#b45309", "#047857"],
          dark: ["#fcd34d", "#6ee7b7"],
        },
      },
      {
        share: 0.8,
        draw: star,
        upright: true,
        size: [6, 12],
        alpha: [0.5, 0.9],
        colors: {
          light: ["#d97706", "#0d9488"],
          dark: ["#fde68a", "#99f6e4"],
        },
      },
    ],
  },

  lanterns: {
    motion: "rise",
    density: 0.3,
    stillAt: 3,
    kinds: [
      {
        share: 1,
        draw: lantern,
        upright: true,
        size: [18, 32],
        speed: [12, 28],
        alpha: [0.75, 0.95],
        colors: {
          light: ["#dc2626", "#b91c1c"],
          dark: ["#ef4444", "#dc2626"],
        },
      },
    ],
  },
};
