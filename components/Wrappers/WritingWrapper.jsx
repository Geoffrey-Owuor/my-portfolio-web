"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
} from "lucide-react";
import { formatDate } from "@/utils/Helpers";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import SectionTitle from "./SectionTitle";
import EmptyState from "../Modules/EmptyState";
import ScrollReveal from "../Modules/ScrollReveal";
import Tooltip from "../Modules/Tooltip";
import { ProgressLink } from "../Modules/RouteProgress";

// Where a card sits at each whole distance from the focused one; in between
// (mid-swipe) it is interpolated. `x` is a share of the card's own width, so
// the peeks keep their proportions at every size. Two cards show on each
// side; any further back fade out behind the second. The cards stay opaque
// so the peeks are clean edges; only the text of a card out of focus fades.
const PLACES = [
  { x: 0, scale: 1 },
  { x: 12, scale: 0.92 },
  { x: 22, scale: 0.84 },
];

const lerp = (a, b, t) => a + (b - a) * t;

// `offset` is the card's signed distance from the front, fractional while
// the stack moves.
const placeFor = (offset) => {
  const depth = Math.min(Math.abs(offset), PLACES.length - 1);
  const low = Math.floor(depth);
  const high = Math.min(low + 1, PLACES.length - 1);
  const t = depth - low;
  return {
    x: Math.sign(offset) * lerp(PLACES[low].x, PLACES[high].x, t),
    scale: lerp(PLACES[low].scale, PLACES[high].scale, t),
  };
};

// A swipe settles on the nearest card, but a pull past this share of a card
// width, or a flick this fast (px/s), always moves at least one.
const SWIPE_SHARE = 0.2;
const SWIPE_VELOCITY = 400;
// Past the first or last card the stack gives this much per pixel dragged.
const EDGE_RESISTANCE = 0.25;
const SPRING = { type: "spring", stiffness: 260, damping: 30 };

const iconButton =
  "border-border-subtle text-text-muted hover:text-text-primary hover:border-accent focus-visible:border-accent rounded-control flex h-9 w-9 cursor-pointer items-center justify-center border transition-colors focus-visible:outline-none disabled:cursor-default disabled:opacity-40 disabled:hover:border-border-subtle disabled:hover:text-text-muted";

// One card. Its place comes from `position`, the stack's (fractional) front
// card, so it follows a finger mid-swipe and springs when let go.
const StackCard = ({
  post,
  index,
  count,
  position,
  focused,
  linkRef,
  onClickCapture,
}) => {
  const offset = useTransform(position, (p) => index - p);
  const x = useTransform(offset, (o) => `${placeFor(o).x}%`);
  const scale = useTransform(offset, (o) => placeFor(o).scale);
  // Past the second card it fades out behind it.
  const opacity = useTransform(offset, (o) =>
    Math.max(0, Math.min(1, 3 - Math.abs(o))),
  );
  const zIndex = useTransform(offset, (o) =>
    Math.round((count - Math.abs(o)) * 10),
  );
  const pointerEvents = useTransform(offset, (o) =>
    Math.abs(o) > 2.5 ? "none" : "auto",
  );
  // The text comes in over the last stretch of the way to the front, so a
  // half-pulled card shows only a hint of it.
  const textOpacity = useTransform(offset, (o) =>
    Math.max(0, 1 - Math.abs(o) * 1.25),
  );

  return (
    <motion.div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}`}
      aria-hidden={!focused}
      style={{ x, scale, opacity, zIndex, pointerEvents }}
      className="col-start-1 row-start-1 w-[86%] justify-self-center sm:w-[78%]"
    >
      <ProgressLink
        ref={linkRef}
        href={`/blog/${post.slug}`}
        tabIndex={focused ? undefined : -1}
        draggable={false}
        onClickCapture={onClickCapture}
        className={`group border-border-subtle bg-surface-raised rounded-card flex h-full flex-col border p-5 shadow-lg transition-colors select-none focus-visible:outline-none sm:p-7 ${
          focused
            ? "hover:border-accent focus-visible:border-accent"
            : "cursor-pointer"
        }`}
      >
        <motion.span
          style={{ opacity: textOpacity }}
          className="flex flex-1 flex-col"
        >
          <span className="text-text-muted font-mono text-xs tabular-nums">
            {formatDate(post.date)}
            <span aria-hidden="true"> · </span>
            {post.readTime}
          </span>
          <span className="text-text-primary group-hover:text-accent mt-3 block text-lg font-semibold transition-colors sm:text-xl">
            {post.title}
          </span>
          <span className="text-text-muted mt-2 line-clamp-3 block text-sm leading-relaxed">
            {post.excerpt}
          </span>
          <span className="text-accent mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold">
            Read post
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
          </span>
        </motion.span>
      </ProgressLink>
    </motion.div>
  );
};

// The most recent posts as a stack of spread cards: one in focus, its
// neighbours peeking out behind it on either side. Arrows, the dots, a swipe,
// the arrow keys or a click on a peeking card bring another to the front;
// mid-swipe the stack follows the finger, the next card's text fading in as
// it comes forward. Only the focused card is a working link; the others are
// hidden from screen readers, which move through the posts with the arrows
// and hear the position read out.
const WritingWrapper = ({ posts }) => {
  const [active, setActive] = useState(0);
  const position = useMotionValue(0);
  const settle = useRef(null);
  const pan = useRef(null);
  const stackRef = useRef(null);
  const linkRefs = useRef([]);
  const panned = useRef(false);
  const keyboardMove = useRef(false);
  const reducedMotion = usePrefersReducedMotion();
  const count = posts?.length ?? 0;
  const clamp = (index) => Math.max(0, Math.min(count - 1, index));

  // Springs `position` to the new front card from wherever it is now, so a
  // swipe let go halfway carries on from there. Reduced motion jumps.
  const go = (index) => {
    const next = clamp(index);
    settle.current?.stop();
    setActive(next);
    if (reducedMotion) position.set(next);
    else settle.current = animate(position, next, SPRING);
  };

  // After an arrow key, focus follows the card to the front, since the one
  // that had it just stopped being a link.
  useEffect(() => {
    if (!keyboardMove.current) return;
    keyboardMove.current = false;
    linkRefs.current[active]?.focus({ preventScroll: true });
  }, [active]);

  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    keyboardMove.current = event.target.tagName === "A";
    go(active + step);
  };

  // A pull of one card width moves the stack one card, so the card coming
  // forward keeps pace with the finger.
  const onPanStart = () => {
    panned.current = true;
    settle.current?.stop();
    const card = stackRef.current?.firstElementChild;
    pan.current = {
      from: position.get(),
      width: card?.offsetWidth || 300,
    };
  };

  const onPan = (_, { offset }) => {
    if (!pan.current) return;
    let next = pan.current.from - offset.x / pan.current.width;
    if (next < 0) next *= EDGE_RESISTANCE;
    else if (next > count - 1) {
      next = count - 1 + (next - (count - 1)) * EDGE_RESISTANCE;
    }
    position.set(next);
  };

  const onPanEnd = (_, { velocity }) => {
    // The click a pan ends in (if any) arrives before this timer runs.
    setTimeout(() => (panned.current = false), 0);
    pan.current = null;
    const now = position.get();
    const moved = now - active;
    let target = Math.round(now);
    if (Math.abs(velocity.x) >= SWIPE_VELOCITY) {
      target = active - Math.sign(velocity.x);
    } else if (Math.abs(moved) >= SWIPE_SHARE && target === active) {
      target = active + Math.sign(moved);
    }
    go(target);
  };

  const current = posts?.[active];

  return (
    <div className="min-w-0">
      <SectionTitle
        title="Latest Writing"
        subtitle="Notes from building things"
        alertMessage="Fresh from the blog"
        alertIcon={NotebookPen}
      />

      <ScrollReveal>
        {count > 0 && (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Latest posts"
            onKeyDown={onKeyDown}
          >
            {/* Every card shares one grid cell, so the stack is as tall as
                its tallest card. `overflow-x-clip` trims the outer peeks on
                a narrow phone without clipping the shadows vertically. */}
            <motion.div
              ref={stackRef}
              onPanStart={onPanStart}
              onPan={onPan}
              onPanEnd={onPanEnd}
              style={{ touchAction: "pan-y" }}
              className="isolate grid overflow-x-clip py-2"
            >
              {posts.map((post, index) => (
                <StackCard
                  key={post.id}
                  post={post}
                  index={index}
                  count={count}
                  position={position}
                  focused={index === active}
                  linkRef={(el) => (linkRefs.current[index] = el)}
                  onClickCapture={(event) => {
                    // A swipe ends in a click on a touch screen: it moved
                    // the stack, so it doesn't open the post.
                    if (panned.current || index !== active) {
                      event.preventDefault();
                      event.stopPropagation();
                    }
                    if (!panned.current && index !== active) go(index);
                  }}
                />
              ))}
            </motion.div>

            {count > 1 && (
              <div className="mt-5 flex items-center justify-center gap-4">
                <Tooltip label="Previous post">
                  <button
                    type="button"
                    onClick={() => go(active - 1)}
                    disabled={active === 0}
                    aria-label="Previous post"
                    className={iconButton}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </Tooltip>

                <div className="flex items-center gap-1">
                  {posts.map((post, index) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => go(index)}
                      aria-label={`Show post ${index + 1}: ${post.title}`}
                      aria-current={index === active ? "true" : undefined}
                      className="group flex h-6 w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none"
                    >
                      <span
                        className={`group-focus-visible:ring-accent block h-2 rounded-full transition-all group-focus-visible:ring-2 ${
                          index === active
                            ? "bg-accent w-5"
                            : "bg-text-muted/40 group-hover:bg-text-muted w-2"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <Tooltip label="Next post">
                  <button
                    type="button"
                    onClick={() => go(active + 1)}
                    disabled={active === count - 1}
                    aria-label="Next post"
                    className={iconButton}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </Tooltip>
              </div>
            )}

            <p className="sr-only" aria-live="polite">
              {`Post ${active + 1} of ${count}: ${current?.title ?? ""}`}
            </p>
          </div>
        )}

        {!count && (
          <EmptyState
            command="ls ~/blog"
            failed={!posts}
            emptyMessage="No posts published yet."
          />
        )}

        <div className={count > 0 ? "mt-6 text-center" : "mt-6"}>
          <ProgressLink
            href="/blogs"
            className="text-accent inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            Read all posts
          </ProgressLink>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default WritingWrapper;
