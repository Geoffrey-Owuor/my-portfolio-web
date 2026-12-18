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
 * `emptyMessage`. `label` is the [singular, plural] noun for an entry, which
 * the "Showing x of y" count beside the buttons is read with.
 *
 * Show more's card rises in (RevealItem); Show less's fades out and the
 * list closes up (useCollapseOut). An entry's key changes as it is shown or
 * hidden, so a card that comes back is a fresh RevealItem and rises in
 * again rather than snapping into place.
 */

const EntryList = ({ entries, title, empty, label }) => {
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
                ? "border-border-subtle hover:border-accent rounded-card grid grid-cols-1 border p-6 transition-colors duration-150 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8"
                : "hidden"
            }
          >
            {/* From lg up: when, what and where in a left column, and the
                description beside it, so it fills the card at a readable
                line length (about 90 characters). Stacked below lg. */}
            <div className="min-w-0">
              <time className="text-text-muted mb-2 block font-mono text-sm leading-none">
                {entry.timeline}
              </time>

              <h3 className="text-text-primary text-h3 font-semibold">
                {entry.title}
              </h3>

              <p className="text-text-muted mb-3 font-mono text-base italic lg:mb-0">
                {entry.place}
              </p>
            </div>

            <div className="prose prose-gray dark:prose-invert text-text-muted lg:border-border-subtle max-w-none text-base font-normal lg:-my-6 lg:border-l lg:py-6 lg:pl-8">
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
        shown={visibleCount}
        total={entries?.length}
        label={label}
      />
    </div>
  );
};

export default EntryList;
