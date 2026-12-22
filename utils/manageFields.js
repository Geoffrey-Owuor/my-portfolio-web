import { SKILL_CATEGORIES, SKILL_ICONS } from "./skills";

// Field rules for /manage content, shared by the forms (inline errors) and the
// /api/manage routes (the check that counts). `name` is the database column,
// and `max` matches its varchar limit, so an over-long value is a field error
// rather than a 500. The two unlimited text columns get a generous cap so one
// request can't store an unbounded value. A `select` field's value must be one
// of its `options` ids.
export const MANAGE_FIELDS = {
  projects: [
    {
      name: "project_name",
      label: "Name",
      type: "text",
      required: true,
      max: 255,
    },
    { name: "project_link", label: "Link", type: "url", max: 255 },
    {
      name: "project_stack",
      label: "Stack (comma-separated)",
      type: "text",
      required: true,
      max: 1000,
    },
    {
      name: "project_description",
      label: "Description",
      type: "markdown",
      required: true,
      max: 20000,
    },
  ],
  experience: [
    {
      name: "work_title",
      label: "Title",
      type: "text",
      required: true,
      max: 50,
    },
    {
      name: "company_name",
      label: "Company",
      type: "text",
      required: true,
      max: 100,
    },
    {
      name: "work_timeline",
      label: "Timeline",
      type: "text",
      required: true,
      max: 255,
    },
    {
      name: "work_description",
      label: "Description",
      type: "markdown",
      required: true,
      max: 3000,
    },
  ],
  education: [
    {
      name: "learning_title",
      label: "Qualification",
      type: "text",
      required: true,
      max: 255,
    },
    {
      name: "institution",
      label: "Institution",
      type: "text",
      required: true,
      max: 255,
    },
    {
      name: "timeline",
      label: "Timeline",
      type: "text",
      required: true,
      max: 255,
    },
    {
      name: "learning_description",
      label: "Description",
      type: "markdown",
      required: true,
      max: 1000,
    },
  ],
  skills: [
    { name: "name", label: "Name", type: "text", required: true, max: 100 },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      options: SKILL_CATEGORIES,
      max: 20,
    },
    {
      name: "icon",
      label: "Logo",
      type: "select",
      options: SKILL_ICONS,
      emptyLabel: "No logo (listed as text)",
      hint: "A skill with a logo gets its own row; the rest are listed after the rows.",
      max: 30,
    },
  ],
  "soft-skills": [
    {
      name: "skill_description",
      label: "Skill",
      type: "text",
      required: true,
      max: 2000,
    },
  ],
};

// Only http(s), because the value ends up in an href on a public page.
const isHttpUrl = (value) => {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

// Returns { values, errors }. `values` holds every field, trimmed, with an
// empty optional field as null. An empty `errors` means the input is fine.
export const validateManageFields = (fields, input) => {
  const values = {};
  const errors = {};

  for (const field of fields) {
    const raw = input?.[field.name];
    const value = typeof raw === "string" ? raw.trim() : "";

    if (!value) {
      values[field.name] = null;
      if (field.required) errors[field.name] = `${field.label} is required.`;
      continue;
    }

    values[field.name] = value;
    if (value.length > field.max) {
      errors[field.name] = `Keep this to ${field.max} characters or fewer.`;
    } else if (
      field.type === "select" &&
      !field.options.some((option) => option.id === value)
    ) {
      errors[field.name] =
        `Choose a ${field.label.toLowerCase()} from the list.`;
    } else if (field.type === "url" && !isHttpUrl(value)) {
      errors[field.name] =
        "Enter a full link starting with http:// or https://.";
    }
  }

  return { values, errors };
};
