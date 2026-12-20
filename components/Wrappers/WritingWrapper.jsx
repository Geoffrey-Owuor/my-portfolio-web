"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
} from "lucide-react";
import { formatDate } from "@/utils/Helpers";
import SectionTitle from "./SectionTitle";
import EmptyState from "../Modules/EmptyState";
import ScrollReveal from "../Modules/ScrollReveal";
import Tooltip from "../Modules/Tooltip";
import { ProgressLink } from "../Modules/RouteProgress";

// Where a card sits for its distance from the focused one. `x` is a share of
// the card's own width, so the peeks keep their proportions at every size.
// Two cards show on each side; any further back fade out behind the second.
// The cards stay opaque so the peeks are clean edges; only the text of a card
// out of focus fades (see the card's content below).
const PLACES = [
  { x: 0, scale: 1, opacity: 1 },
  { x: 12, scale: 0.92, opacity: 1 },
  { x: 22, scale: 0.84, opacity: 1 },
];
const HIDDEN = { ...PLACES[2], opacity: 0 };

// A pan this far (px) or this fast (px/s) sideways moves one card.
const SWIPE_DISTANCE = 50;
const SWIPE_VELOCITY = 400;

const placeFor = (offset) => {
  const depth = Math.abs(offset);
  const { x, scale, opacity } = PLACES[depth] ?? HIDDEN;
  return { x: `${Math.sign(offset) * x}%`, scale, opacity };
};

const iconButton =
  "border-border-subtle text-text-muted hover:text-text-primary hover:border-accent focus-visible:border-accent rounded-control flex h-9 w-9 cursor-pointer items-center justify-center border transition-colors focus-visible:outline-none disabled:cursor-default disabled:opacity-40 disabled:hover:border-border-subtle disabled:hover:text-text-muted";

// The most recent posts as a stack of spread cards: one in focus, its
// neighbours peeking out behind it on either side. Arrows, the dots, a swipe,
// the arrow keys or a click on a peeking card bring another to the front.
// Only the focused card is a working link; the others are hidden from screen
// readers, which move through the posts with the arrows and hear the
// position read out.
const WritingWrapper = ({ posts }) => {
  const [active, setActive] = useState(0);
  const linkRefs = useRef([]);
  const panned = useRef(false);
  const keyboardMove = useRef(false);
  const count = posts?.length ?? 0;

  const go = (index) => setActive(Math.max(0, Math.min(count - 1, index)));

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

  const onPanEnd = (_, { offset, velocity }) => {
    // The click a pan ends in (if any) arrives before this timer runs.
    setTimeout(() => (panned.current = false), 0);
    if (offset.x <= -SWIPE_DISTANCE || velocity.x <= -SWIPE_VELOCITY) {
      go(active + 1);
    } else if (offset.x >= SWIPE_DISTANCE || velocity.x >= SWIPE_VELOCITY) {
      go(active - 1);
    }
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
              onPanStart={() => (panned.current = true)}
              onPanEnd={onPanEnd}
              style={{ touchAction: "pan-y" }}
              className="isolate grid overflow-x-clip py-2"
            >
              {posts.map((post, index) => {
                const offset = index - active;
                const focused = offset === 0;
                return (
                  <motion.div
                    key={post.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${count}`}
                    aria-hidden={!focused}
                    initial={false}
                    animate={placeFor(offset)}
                    transition={{ type: "spring", stiffness: 260, damping: 30 }}
                    style={{ zIndex: count - Math.abs(offset) }}
                    className={`col-start-1 row-start-1 w-[86%] justify-self-center sm:w-[78%] ${
                      Math.abs(offset) > 2 ? "pointer-events-none" : ""
                    }`}
                  >
                    <ProgressLink
                      ref={(el) => (linkRefs.current[index] = el)}
                      href={`/blog/${post.slug}`}
                      tabIndex={focused ? undefined : -1}
                      draggable={false}
                      onClickCapture={(event) => {
                        // A swipe ends in a click on a touch screen: it
                        // moved the stack, so it doesn't open the post.
                        if (panned.current) {
                          event.preventDefault();
                          event.stopPropagation();
                          return;
                        }
                        if (!focused) {
                          event.preventDefault();
                          event.stopPropagation();
                          go(index);
                        }
                      }}
                      className={`group border-border-subtle bg-surface-raised rounded-card flex h-full flex-col border p-5 shadow-lg transition-colors select-none focus-visible:outline-none sm:p-7 ${
                        focused
                          ? "hover:border-accent focus-visible:border-accent"
                          : "cursor-pointer"
                      }`}
                    >
                      <span
                        className={`flex flex-1 flex-col transition-opacity duration-300 ${
                          focused ? "opacity-100" : "opacity-0"
                        }`}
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
                      </span>
                    </ProgressLink>
                  </motion.div>
                );
              })}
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
