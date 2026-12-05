"use client";
import { Briefcase, BriefcaseBusiness } from "lucide-react";
import EntryList from "./EntryList";

// Client-side so it can hand EntryList its icons (components can't cross
// from the server component as props).
const ExperienceWrapper = ({ experiences }) => (
  <EntryList
    entries={
      experiences?.map((exp) => ({
        id: exp.id,
        timeline: exp.work_timeline,
        title: exp.work_title,
        place: exp.company_name,
        description: exp.description,
      })) ?? null
    }
    title={{
      sectionId: "experience",
      title: "My Experience",
      subtitle: "Where I've been",
      alertMessage: "Every role taught me something new",
      alertIcon: BriefcaseBusiness,
    }}
    dotIcon={Briefcase}
    empty={{
      command: "cat experience.md",
      emptyMessage: "No experience entries yet.",
    }}
  />
);

export default ExperienceWrapper;
