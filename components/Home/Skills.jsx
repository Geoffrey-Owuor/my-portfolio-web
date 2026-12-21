import { skillIcons } from "@/assets/assets";
import { getCachedSkills } from "@/cache/CachedData";
import { SKILL_CATEGORIES } from "@/utils/skills";
import SkillsWrapper from "../Wrappers/SkillsWrapper";

const Skills = async () => {
  // null when the read failed — see cache/CachedData.js
  const data = await getCachedSkills();

  // Grouped here, and the logos rendered here, so their SVG path data stays
  // out of the client bundle. A skill whose logo is set gets its own row; the
  // rest are listed after the rows. Empty categories are left out.
  const groups = data
    ? SKILL_CATEGORIES.map(({ id, label }) => {
        const inCategory = data.skills.filter((skill) => skill.category === id);
        const featured = [];
        const others = [];
        for (const skill of inCategory) {
          const Logo = skillIcons[skill.icon];
          if (Logo) {
            featured.push({
              id: skill.id,
              name: skill.name,
              icon: <Logo className="size-5" />,
            });
          } else {
            others.push({ id: skill.id, name: skill.name });
          }
        }
        return { id, label, featured, others };
      }).filter((group) => group.featured.length + group.others.length > 0)
    : null;

  return (
    <section id="skills" className="section-shell">
      {/* The Stack section merged into this one; keeps old /#stack links
          landing here. */}
      <span id="stack" aria-hidden="true" />
      <SkillsWrapper groups={groups} softSkills={data?.softSkills ?? null} />
    </section>
  );
};

export default Skills;
