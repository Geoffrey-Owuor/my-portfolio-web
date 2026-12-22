import { SKILL_CATEGORIES, SKILL_ICONS } from "@/utils/skills";

// How each list reads on /manage. Field rules live in utils/manageFields.js.
// `groups` splits a list under headings, in that order, by `groupBy`; rows
// move only within their group.
export const MANAGE_LISTS = {
  projects: {
    noun: "project",
    title: (row) => row.project_name,
    detail: (row) => row.project_stack,
    reorderable: true,
  },
  experience: {
    noun: "role",
    title: (row) => row.work_title,
    detail: (row) => `${row.company_name} · ${row.work_timeline}`,
    reorderable: true,
  },
  education: {
    noun: "qualification",
    title: (row) => row.learning_title,
    detail: (row) => `${row.institution} · ${row.timeline}`,
    reorderable: true,
  },
  skills: {
    noun: "skill",
    title: (row) => row.name,
    detail: (row) =>
      row.icon
        ? `Own row, ${SKILL_ICONS.find((icon) => icon.id === row.icon)?.label ?? row.icon} logo`
        : "Listed as text",
    reorderable: true,
    groupBy: "category",
    groups: SKILL_CATEGORIES,
  },
  "soft-skills": {
    noun: "soft skill",
    title: (row) => row.skill_description,
    reorderable: true,
  },
};

export const iconButtonClass =
  "text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control cursor-pointer p-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

export const capitalize = (text) =>
  text.charAt(0).toUpperCase() + text.slice(1);
