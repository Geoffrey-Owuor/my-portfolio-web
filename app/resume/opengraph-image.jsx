import { OG_CONTENT_TYPE, OG_SIZE, pageCard } from "@/lib/OgCard";

export const alt = "Geoffrey Owuor's résumé";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function ResumeCard() {
  return pageCard({
    path: "~/resume",
    title: "Résumé",
    tags: ["Experience", "Education", "Skills"],
    meta: "Full-stack developer · Nairobi, Kenya",
  });
}
