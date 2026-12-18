import { socials } from "@/assets/assets";
import { Terminal } from "lucide-react";
import { EMAIL } from "@/utils/links";

const Footer = () => {
  // Get the current year for the copyright
  const currentYear = new Date().getFullYear();

  // Convert the socials object into an array to map over it
  // e.g., [['twitterLogo', { link: '...', icon: '...' }], ...]
  const socialEntries = Object.entries(socials);

  return (
    <footer
      id="footer"
      // Use a subtle top border to separate it from the content above
      className="container-page py-8"
    >
      {/* Border div */}
      <div className="border-border-rule bleed-full mb-6 h-px border-t" />

      {/* Mail to me */}
      <div className="mx-auto flex flex-col items-center justify-between gap-6 md:flex-row">
        <div className="text-text-muted hover:text-text-primary font-mono text-sm font-medium transition-colors">
          <a href={`mailto:${EMAIL}`} className="hover:underline">
            {/* The prompt is decoration: read as just "mail jeff". */}
            <span aria-hidden="true">$ </span>mail jeff
          </a>
        </div>

        {/* Copyright Notice */}
        <div className="text-text-muted flex items-center justify-center space-x-2 text-sm">
          <span>
            &copy; <span className="font-mono">{currentYear}</span>{" "}
            <span className="font-mono">Jeff</span>
          </span>

          {/* Dot Separator */}
          <span>•</span>

          {/* Status line */}
          <span className="text-accent inline-flex items-center gap-1.5 font-mono font-medium">
            <Terminal className="h-4 w-4" />
            status: shipping
          </span>
        </div>

        {/* Social Icons */}
        <div className="flex items-center gap-4">
          {socialEntries.map(([key, { link, icon: Icon }]) => (
            <a
              key={key}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow me on ${key.replace("Logo", "")}`} // for accessibility
              className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control p-2 transition-colors"
            >
              <Icon className="h-6 w-6" />
            </a>
          ))}
        </div>
      </div>
      {/* Large display name */}
      <div className="mt-6 overflow-hidden">
        <p
          className="text-border-subtle dark:text-surface-raised text-center font-mono text-7xl leading-none font-black tracking-wide select-none md:text-9xl"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, transparent 90%)",
            maskImage: "linear-gradient(to bottom, black 0%, transparent 90%)",
          }}
        >
          Owuor
        </p>
      </div>
    </footer>
  );
};

export default Footer;
