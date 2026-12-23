import { OG_CONTENT_TYPE, OG_SIZE, pageCard } from "@/lib/OgCard";

export const alt = "Geoffrey Owuor's blog";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function BlogsCard() {
  return pageCard({
    path: "~/blogs",
    title: "Thoughts and writing on software, security and emerging tech",
  });
}
