// The Skills section's categories and logos, shared by /manage's form (the
// choices), the routes (validation) and the homepage. Ids match the `skills`
// table's check constraint; icon keys map to logos in assets/assets.js.
export const SKILL_CATEGORIES = [
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend & data" },
  { id: "infra", label: "Infra & tooling" },
];

export const SKILL_ICONS = [
  { id: "react", label: "React" },
  { id: "nextjs", label: "Next.js" },
  { id: "typescript", label: "TypeScript" },
  { id: "javascript", label: "JavaScript" },
  { id: "tailwind", label: "Tailwind CSS" },
  { id: "nodejs", label: "Node.js" },
  { id: "postgresql", label: "PostgreSQL" },
  { id: "mysql", label: "MySQL" },
  { id: "azure", label: "Azure" },
  { id: "vercel", label: "Vercel" },
  { id: "git", label: "Git" },
  { id: "python", label: "Python" },
];

export const getSkillCategory = (id) =>
  SKILL_CATEGORIES.find((category) => category.id === id);
