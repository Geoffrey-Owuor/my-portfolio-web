import { homeCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/OgCard";

// The site's social preview. Being a file convention, it also covers child
// routes that have no card of their own and set no images.
export const alt = "Geoffrey Owuor | Full-Stack Developer in Nairobi";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return homeCard();
}
