"use client";

import { HeartHandshake } from "lucide-react";
import SectionTitle from "./SectionTitle";
import EmptyState from "../Modules/EmptyState";
import ScrollReveal, { RevealItem } from "../Modules/ScrollReveal";

// `groups` is null when the read failed. Each group's `featured` skills have
// a logo (already rendered on the server) and get a row; `others` follow as
// one line of text.
const SkillsWrapper = ({ groups, softSkills }) => {
  return (
    <div className="min-w-0">
      <SectionTitle title="My Skills" subtitle="What I work with and how" />

      <ScrollReveal>
        {groups?.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-3">
            {groups.map((group, index) => (
              <RevealItem
                as="section"
                key={group.id}
                from="lift"
                index={index}
                aria-labelledby={`skills-${group.id}`}
                className="border-border-subtle bg-surface rounded-card flex flex-col overflow-hidden border"
              >
                <h3
                  id={`skills-${group.id}`}
                  className="border-border-subtle text-text-muted flex items-baseline justify-between gap-3 border-b px-5 py-3 font-mono text-xs tracking-wider uppercase"
                >
                  {group.label}
                  <span className="tabular-nums" aria-hidden="true">
                    {String(
                      group.featured.length + group.others.length,
                    ).padStart(2, "0")}
                  </span>
                </h3>

                {group.featured.length > 0 && (
                  // Monochrome logos paint with currentColor, so the row's
                  // text colour is what keeps them legible in both themes.
                  <ul className="divide-border-subtle text-text-primary divide-y">
                    {group.featured.map((skill) => (
                      <li
                        key={skill.id}
                        className="flex items-center gap-3 px-5 py-2.5 text-sm"
                      >
                        <span className="flex size-5 shrink-0 items-center justify-center">
                          {skill.icon}
                        </span>
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                )}

                {group.others.length > 0 && (
                  <ul
                    className={`text-text-muted flex flex-wrap gap-x-2 gap-y-1 px-5 py-4 text-sm leading-relaxed ${
                      group.featured.length > 0
                        ? "border-border-subtle mt-auto border-t"
                        : ""
                    }`}
                  >
                    {group.others.map((skill, i) => (
                      <li key={skill.id}>
                        {skill.name}
                        {i < group.others.length - 1 && (
                          <span aria-hidden="true" className="ml-2">
                            ·
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </RevealItem>
            ))}
          </div>
        ) : (
          <EmptyState
            command="ls ~/skills"
            failed={!groups}
            emptyMessage="No skills listed yet."
          />
        )}

        {/* "How I work": a quiet line of short phrases. */}
        {softSkills?.length > 0 && (
          <div className="text-text-muted mt-6 flex flex-col items-center gap-2 text-sm sm:flex-row sm:items-baseline sm:gap-3">
            <h3 className="flex shrink-0 items-center gap-1.5 font-medium">
              <HeartHandshake className="size-3.5" aria-hidden="true" />
              How I work
            </h3>
            {/* One phrase per line on phones, where the dots would trail. */}
            <ul className="flex flex-col items-center gap-1 sm:flex-row sm:flex-wrap sm:gap-x-2 sm:gap-y-1">
              {softSkills.map((skill, i) => (
                <li key={skill.id}>
                  {skill.skill_description}
                  {i < softSkills.length - 1 && (
                    <span aria-hidden="true" className="ml-2 hidden sm:inline">
                      ·
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </ScrollReveal>
    </div>
  );
};

export default SkillsWrapper;
