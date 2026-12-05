"use client";
import { useState } from "react";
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
 * the SectionTitle props; `dotIcon` is the icon on the timeline's line, and
 * `empty` the EmptyState's `command` and `emptyMessage`.
 */
const EntryList = ({ entries, title, dotIcon: DotIcon, empty }) => {
  // Every entry is in the HTML; the ones past visibleCount are only hidden.
  const [visibleCount, setVisibleCount] = useState(1);
  const canShowMore = visibleCount < (entries?.length ?? 0);
  const canShowLess = visibleCount > 1;

  const handleShowMore = () =>
    setVisibleCount((prev) => Math.min(prev + 1, entries.length));
  const handleShowLess = () => setVisibleCount((prev) => Math.max(prev - 1, 1));

  return (
    <div className="min-w-0">
      <SectionTitle {...title} />

      {/* Vertical Timeline */}
      <ol className="border-border-subtle relative md:border-l">
        {(entries ?? []).map((entry, index) => (
          // Only the card slides. A transform on the <li> would make it the
          // dot's containing block, so the dot would ride along and then snap
          // back to the line when the transform is cleared.
          <li
            key={entry.id}
            className={index < visibleCount ? "mb-10 md:ml-6" : "hidden"}
          >
            {/* The "dot" on the line: pops in place, never moves */}
            <RevealItem
              as="span"
              from="pop"
              className="bg-surface-raised ring-surface absolute -left-3 hidden h-6 w-6 items-center justify-center rounded-full ring-8 md:flex"
            >
              <DotIcon className="text-text-muted h-4 w-4" />
            </RevealItem>

            {/* Timeline Content with hover effect */}
            <RevealItem
              from="slide"
              className="border-border-subtle hover:border-accent group rounded-card relative flex flex-col border p-6 transition-colors duration-150"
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
          </li>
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
