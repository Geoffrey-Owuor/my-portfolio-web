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

// The share icons in a post's or a project's header.
const ShareLinks = ({ url, title, className = "" }) => (
  <div
    role="group"
    aria-label="Share"
    className={`text-text-muted flex items-center gap-2 ${className}`}
  >
    <span aria-hidden="true" className="mr-1 font-mono text-xs">
      Share
    </span>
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
);

export default ShareLinks;
