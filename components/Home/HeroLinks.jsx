"use client";

import { FileText, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "../Icons/BrandIcons";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/utils/links";
import { copyText } from "@/utils/copyText";
import { useToast } from "../Modules/Toaster";
import { ProgressLink } from "../Modules/RouteProgress";
import Tooltip from "../Modules/Tooltip";

const buttonClass =
  "border-border-subtle text-text-muted hover:border-accent hover:text-accent rounded-control flex h-9 w-9 cursor-pointer items-center justify-center border transition-colors";
const iconClass = "h-4.5 w-4.5";

const openMail = () => {
  window.location.href = `mailto:${EMAIL}`;
};

/**
 * The hero's icon links: copy my email, résumé, LinkedIn, GitHub. Icon only,
 * named by their tooltips and labels. Email copies rather than opening a mail
 * app, which many visitors don't have set up; the toast offers the app too.
 */
const HeroLinks = ({ className = "" }) => {
  const toast = useToast();

  const copyEmail = async () => {
    try {
      await copyText(EMAIL);
      toast.success(EMAIL, {
        id: "hero-email",
        title: "Email address copied",
        action: { label: "Open mail app", icon: Mail, onClick: openMail },
      });
    } catch {
      openMail();
    }
  };

  const items = [
    {
      label: "Copy email address",
      icon: <Mail className={iconClass} aria-hidden="true" />,
      onClick: copyEmail,
    },
    {
      label: "Résumé",
      icon: <FileText className={iconClass} aria-hidden="true" />,
      href: RESUME_URL,
    },
    {
      label: "LinkedIn",
      icon: <LinkedInIcon className={iconClass} />,
      href: LINKEDIN_URL,
      external: true,
    },
    {
      label: "GitHub",
      icon: <GitHubIcon className={iconClass} />,
      href: GITHUB_URL,
      external: true,
    },
  ];

  return (
    <ul aria-label="Contact and profiles" className={`flex gap-2 ${className}`}>
      {items.map(({ label, icon, onClick, href, external }) => (
        <li key={label} className="flex">
          <Tooltip label={label}>
            {onClick ? (
              <button
                type="button"
                onClick={onClick}
                aria-label={label}
                className={buttonClass}
              >
                {icon}
              </button>
            ) : external ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (opens in a new tab)`}
                className={buttonClass}
              >
                {icon}
              </a>
            ) : (
              <ProgressLink
                href={href}
                aria-label={label}
                className={buttonClass}
              >
                {icon}
              </ProgressLink>
            )}
          </Tooltip>
        </li>
      ))}
    </ul>
  );
};

export default HeroLinks;
