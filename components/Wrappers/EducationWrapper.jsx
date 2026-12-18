"use client";
import { School } from "lucide-react";
import EntryList from "./EntryList";

// Client-side so it can hand EntryList its icon (components can't cross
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
      title: "My Education",
      subtitle: "How I got here",
      alertMessage: "Always learning, always figuring things out",
      alertIcon: School,
    }}
    label={["entry", "entries"]}
    empty={{
      command: "cat education.md",
      emptyMessage: "No education entries yet.",
    }}
  />
);

export default EducationWrapper;
