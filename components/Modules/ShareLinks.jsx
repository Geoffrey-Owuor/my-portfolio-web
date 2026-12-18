import { Share2 } from "lucide-react";
import { shareIcons } from "@/assets/assets";

const getShareLink = (platformKey, url, title) => {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  switch (platformKey) {
    case "twitterLink":
      return `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    case "linkedinLink":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
    case "facebookLink":
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    case "whatsappLink":
      return `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`;
    default:
      return "#";
  }
};

// The share row in a post's or a project's header.
const ShareLinks = ({ url, title, className = "" }) => (
  <div className={`text-text-muted flex items-center gap-4 ${className}`}>
    <span className="inline-flex items-center gap-1">
      <Share2 className="h-4 w-4" />
      Share:
    </span>
    <div className="flex items-center gap-2">
      {Object.entries(shareIcons).map(([key, Icon]) => (
        <a
          key={key}
          href={getShareLink(key, url, title)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${key.replace("Link", "")}`}
          className="border-border-subtle hover:border-accent hover:text-text-primary rounded-control border p-2 transition-colors"
        >
          <Icon className="h-3 w-3" />
        </a>
      ))}
    </div>
  </div>
);

export default ShareLinks;
