"use client";
import { Link2 } from "lucide-react";
import { useToast } from "../Modules/Toaster";
import { copyText } from "@/utils/copyText";
import Tooltip from "../Modules/Tooltip";

// The link icon after a section heading: jumps to the section (the browser
// follows the hash as usual) and copies the section's address to share.
const HeadingLink = ({ id }) => {
  const toast = useToast();

  const handleClick = async (e) => {
    // ctrl/cmd-click opens a new tab as usual
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(window.location.href);
    url.hash = id;
    try {
      await copyText(url.toString());
      toast.success("Link to this section copied", { id: "heading-link" });
    } catch {
      // Copying is a bonus; the jump still happens
    }
  };

  return (
    <Tooltip
      label="Copy link to this section"
      className="not-prose ml-2 translate-y-[-0.1em] align-middle"
    >
      <a
        href={`#${id}`}
        onClick={handleClick}
        aria-label="Copy link to this section"
        className="heading-link not-prose text-text-muted hover:text-accent focus-visible:ring-accent rounded-control inline-flex items-center p-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:outline-none [@media(hover:none)]:opacity-60"
      >
        <Link2 className="h-[0.75em] w-[0.75em]" aria-hidden />
      </a>
    </Tooltip>
  );
};

export default HeadingLink;
