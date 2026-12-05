"use client";
import { GraduationCap, School } from "lucide-react";
import EntryList from "./EntryList";

// Client-side so it can hand EntryList its icons (components can't cross
// from the server component as props).
const EducationWrapper = ({ educationData }) => (
  <EntryList
    entries={
      educationData?.map((education) => ({
        id: education.id,
        timeline: education.timeline,
        title: education.learning_title,
        place: education.institution,
        description: education.description,
      })) ?? null
    }
    title={{
      sectionId: "education",
      title: "My Education",
      subtitle: "How I got here",
      alertMessage: "Always learning, always figuring things out",
      alertIcon: School,
    }}
    dotIcon={GraduationCap}
    empty={{
      command: "cat education.md",
      emptyMessage: "No education entries yet.",
    }}
  />
);

export default EducationWrapper;
