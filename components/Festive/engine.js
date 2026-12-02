// Draws one effect (see effects.js) on a canvas. No React and no DOM beyond
// the canvas, so the homepage and /manage's previews share it.

const random = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// Counts follow the canvas's area, with a lower ceiling on phone widths.
// `density` thins out effects whose pieces are big.
const particleCount = (width, height, density = 1) =>
  Math.max(
    8,
    Math.round(
      clamp((width * height) / 9000, 22, width < 640 ? 35 : 90) * density,
    ),
  );

const pickKind = (kinds) => {
  let roll = Math.random();
  return kinds.find((kind) => (roll -= kind.share) < 0) ?? kinds[0];
};

// What every particle has, whatever moves it.
const makeParticle = (kinds, theme) => {
  const kind = pickKind(kinds);
  return {
    draw: kind.draw,
    speed: kind.speed ? random(...kind.speed) : 0,
    size: random(...kind.size),
    alpha: random(...kind.alpha),
    color: pick(kind.colors[theme]),
    // Upright pieces lean a little but never turn over.
    angle: kind.upright ? random(-0.2, 0.2) : random(0, Math.PI * 2),
    spin: kind.upright ? 0 : random(-0.6, 0.6),
    sway: kind.sway ?? 10,
    phase: random(0, Math.PI * 2),
    upright: kind.upright,
    text: kind.texts && pick(kind.texts),
  };
};

const paint = (ctx, p, alpha = p.alpha) => {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  // Turning over in the air, for what tumbles.
  if (p.tumble) ctx.scale(1, Math.cos(p.tumble));
  p.draw(ctx, p.size, p.color, p.text);
  ctx.restore();
};

// Each motion returns { step(dt, t), render(ctx, t) }.
const float =
  (direction) =>
  ({ effect, theme, width, height }) => {
    // Far enough out that the largest piece has left before it comes back.
    const margin = 40;
    const particles = Array.from(
      { length: particleCount(width, height, effect.density) },
      () => ({
        ...makeParticle(effect.kinds, theme),
        x: random(0, width),
        y: random(-margin, height + margin),
      }),
    );
    return {
      step(dt, t) {
        for (const p of particles) {
          p.y += p.speed * direction * dt;
          p.x += Math.sin(t * 0.7 + p.phase) * p.sway * dt;
          p.angle += p.spin * dt;
          if (p.y > height + margin || p.y < -margin) {
            p.y = direction > 0 ? -margin : height + margin;
            p.x = random(0, width);
          }
        }
      },
      render(ctx) {
        for (const p of particles) paint(ctx, p);
      },
    };
  };

const motions = {
  fall: float(1),
  rise: float(-1),

  // Across the canvas, flapping.
  drift: ({ effect, theme, width, height }) => {
    const margin = 40;
    const particles = Array.from(
      { length: particleCount(width, height, effect.density) },
      () => ({
        ...makeParticle(effect.kinds, theme),
        x: random(-margin, width + margin),
        y: random(0, height),
        direction: pick([-1, 1]),
      }),
    );
    return {
      step(dt, t) {
        for (const p of particles) {
          p.x += p.speed * p.direction * dt;
          p.y += Math.sin(t * 1.3 + p.phase) * p.sway * dt;
          if (p.x < -margin || p.x > width + margin) {
            p.x = p.direction > 0 ? -margin : width + margin;
            p.y = random(0, height);
          }
        }
      },
      render(ctx, t) {
        for (const p of particles) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(1, 0.95 + 0.25 * Math.sin(t * 7 + p.phase));
          p.draw(ctx, p.size, p.color);
          ctx.restore();
        }
      },
    };
  },

  // In place, brightening and dimming slowly.
  twinkle: ({ effect, theme, width, height }) => {
    const particles = Array.from(
      { length: particleCount(width, height, effect.density) },
      () => ({
        ...makeParticle(effect.kinds, theme),
        x: random(0, width),
        y: random(0, height),
        rate: random(0.8, 1.6),
      }),
    );
    return {
      step() {},
      render(ctx, t) {
        for (const p of particles) {
          const glow = 0.5 + 0.5 * Math.sin(t * p.rate + p.phase);
          paint(ctx, p, p.alpha * (0.25 + 0.75 * glow));
        }
      },
    };
  },

  // Two cannons in the bottom corners.
  burst: ({ effect, theme, width, height }) => {
    const gravity = 620;
    // Enough to carry the launch most of the way up, whatever the height.
    const reach = Math.sqrt(2 * gravity * clamp(height, 120, 620));
    const count = Math.round(particleCount(width, height) * 1.4);
    const particles = Array.from({ length: count }, (_, i) => {
      const fromLeft = i % 2 === 0;
      const vy = -reach * random(0.6, 1);
      const p = makeParticle(effect.kinds, theme);
      return {
        ...p,
        x: fromLeft ? 0 : width,
        y: height,
        // Across half the canvas by the time it has gone up and come down.
        vx: (fromLeft ? 1 : -1) * random(0.05, 0.6) * (width / 2),
        vy,
        spin: p.spin * 4,
        // Text stays readable.
        tumble: p.upright ? 0 : p.phase,
        tumbleSpeed: random(4, 9),
        delay: random(0, 0.35),
      };
    });
    return {
      step(dt, t) {
        for (const p of particles) {
          if (t < p.delay) continue;
          // Paper drifts down rather than dropping.
          p.vy = Math.min(p.vy + gravity * dt, 190);
          p.x += (p.vx + Math.sin(t * 3 + p.phase) * 18) * dt;
          p.y += p.vy * dt;
          p.angle += p.spin * dt;
          if (!p.upright) p.tumble += p.tumbleSpeed * dt;
        }
      },
      render(ctx, t) {
        const fade = clamp((effect.duration - t) / 0.8, 0, 1);
        for (const p of particles) {
          if (t >= p.delay) paint(ctx, p, p.alpha * fade);
        }
      },
    };
  },

  fireworks: ({ effect, theme, width, height }) => {
    const rise = 0.5;
    const life = 1.5;
    const spread = clamp(Math.min(width, height) * 0.45, 45, 210);
    const rockets = effect.launches.map((launch) => ({
      launch,
      x: random(width * 0.12, width * 0.88),
      y: random(height * 0.12, height * 0.42),
      color: pick(effect.colors[theme]),
      sparks: Array.from({ length: 42 }, (_, i) => ({
        angle: (i / 42) * Math.PI * 2 + random(-0.08, 0.08),
        reach: spread * (i % 3 ? random(0.8, 1) : random(0.35, 0.6)),
      })),
    }));
    return {
      // Everything follows from t, so there's nothing to step.
      step() {},
      render(ctx, t) {
        ctx.lineCap = "round";
        for (const rocket of rockets) {
          const age = t - rocket.launch;
          if (age < 0 || age > rise + life) continue;
          ctx.strokeStyle = rocket.color;

          if (age < rise) {
            const progress = 1 - (1 - age / rise) ** 2;
            const y = height + (rocket.y - height) * progress;
            ctx.globalAlpha = 0.7;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(rocket.x, y);
            ctx.lineTo(rocket.x, Math.min(y + 18, height));
            ctx.stroke();
            continue;
          }

          // Fast out, slowing to a hang, then sinking as it fades.
          const p = (age - rise) / life;
          const at = (q) => 1 - (1 - clamp(q, 0, 1)) ** 3;
          ctx.globalAlpha = (1 - p) ** 0.7;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (const { angle, reach } of rocket.sparks) {
            const cos = Math.cos(angle) * reach;
            const sin = Math.sin(angle) * reach;
            const drop = spread * 0.35 * p * p;
            ctx.moveTo(
              rocket.x + cos * at(p - 0.06),
              rocket.y + sin * at(p - 0.06) + drop,
            );
            ctx.lineTo(rocket.x + cos * at(p), rocket.y + sin * at(p) + drop);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  },
};

/**
 * start() plays from where it is, stop() freezes it, still() draws one
 * settled frame and destroy() lets go of the canvas. A resize starts the
 * scene over, except once an effect that plays once has ended. `onEnd` is
 * called when one of those finishes.
 */
export const createEngine = (canvas, effect, { theme, onEnd }) => {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let scene = null;
  let time = 0;
  let last = 0;
  let frame = 0;
  let running = false;
  let showStill = false;
  let ended = false;

  // A little past the edges: sizes are rounded, so the last row or column of
  // pixels can fall outside them.
  const clear = () => ctx.clearRect(-2, -2, width + 4, height + 4);

  const render = () => {
    clear();
    scene.render(ctx, time);
  };

  const advance = (dt) => {
    time += dt;
    scene.step(dt, time);
  };

  const build = () => {
    time = 0;
    scene = motions[effect.motion]({ effect, theme, width, height });
  };

  const drawStill = () => {
    if (!scene) return;
    build();
    while (time < effect.stillAt) advance(1 / 30);
    render();
  };

  const loop = (now) => {
    // After a pause or a hidden tab, carry on rather than jump ahead.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    advance(dt);
    if (effect.duration && time >= effect.duration) {
      ended = true;
      running = false;
      clear();
      onEnd?.();
      return;
    }
    render();
    frame = requestAnimationFrame(loop);
  };

  const run = () => {
    if (!running || !scene || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const halt = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const resize = () => {
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    if (!nextWidth || !nextHeight) return;
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (ended) return;
    build();
    if (showStill) drawStill();
    else if (running) run();
    else render();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    start() {
      if (ended) return;
      showStill = false;
      running = true;
      run();
    },
    stop() {
      running = false;
      halt();
    },
    still() {
      running = false;
      showStill = true;
      halt();
      drawStill();
    },
    destroy() {
      running = false;
      halt();
      observer.disconnect();
    },
  };
};
