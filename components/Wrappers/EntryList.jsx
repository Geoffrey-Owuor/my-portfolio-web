"use client";
import { useRef, useState } from "react";
import { useCollapseOut } from "@/hooks/useCollapseOut";
import ShowMoreButtons from "./ShowMoreButtons";
import SectionTitle from "./SectionTitle";
import EmptyState from "../Modules/EmptyState";
import { RevealItem } from "../Modules/ScrollReveal";

/**
 * The Experience and Education sections' shared body: a section title and a
 * list of entry cards (when, what, where, and a description), one shown at
 * first, with Show more / Show less.
 *
 * `entries` is null when the read failed, so the empty state can say so.
 * Each entry is `{ id, timeline, title, place, description }`. `title` is
 * the SectionTitle props and `empty` the EmptyState's `command` and
 * `emptyMessage`.
 *
 * Show more's card rises in (RevealItem); Show less's fades out and the
 * list closes up (useCollapseOut). An entry's key changes as it is shown or
 * hidden, so a card that comes back is a fresh RevealItem and rises in
 * again rather than snapping into place.
 */

const EntryList = ({ entries, title, empty }) => {
  // Every entry is in the HTML; the ones past visibleCount are only hidden.
  const [visibleCount, setVisibleCount] = useState(1);
  const canShowMore = visibleCount < (entries?.length ?? 0);
  const canShowLess = visibleCount > 1;

  const listRef = useRef(null);
  const itemRefs = useRef([]);
  const [collapseOut, busy] = useCollapseOut();

  const handleShowMore = () => {
    if (busy.current) return;
    setVisibleCount((prev) => Math.min(prev + 1, entries.length));
  };
  const handleShowLess = () =>
    collapseOut([itemRefs.current[visibleCount - 1]], listRef.current, () =>
      setVisibleCount((prev) => Math.max(prev - 1, 1)),
    );

  return (
    <div className="min-w-0">
      <SectionTitle {...title} />

      {/* Standalone cards: each rises in as it scrolls into view, or as
          Show more reveals it. */}
      <ol ref={listRef} className="flex flex-col gap-6">
        {(entries ?? []).map((entry, index) => (
          <RevealItem
            key={`${entry.id}-${index < visibleCount ? "shown" : "hidden"}`}
            ref={(el) => (itemRefs.current[index] = el)}
            as="li"
            from="rise"
            className={
              index < visibleCount
                ? "border-border-subtle hover:border-accent rounded-card flex flex-col border p-6 transition-colors duration-150"
                : "hidden"
            }
          >
            <time className="text-text-muted mb-2 block font-mono text-sm leading-none">
              {entry.timeline}
            </time>

            <h3 className="text-text-primary text-h3 font-semibold">
              {entry.title}
            </h3>

            <p className="text-text-muted mb-3 font-mono text-base italic">
              {entry.place}
            </p>

            <div className="prose prose-gray dark:prose-invert text-text-muted max-w-[75ch] text-base font-normal">
              {entry.description}
            </div>
          </RevealItem>
        ))}
      </ol>

      {!entries?.length && (
        <EmptyState
          command={empty.command}
          failed={!entries}
          emptyMessage={empty.emptyMessage}
        />
      )}

      <ShowMoreButtons
        canShowLess={canShowLess}
        canShowMore={canShowMore}
        handleShowMore={handleShowMore}
        handleShowLess={handleShowLess}
      />
    </div>
  );
};

export default EntryList;
