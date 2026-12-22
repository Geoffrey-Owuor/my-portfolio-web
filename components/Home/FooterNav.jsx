"use client";

import { usePathname } from "next/navigation";
import { ProgressLink } from "../Modules/RouteProgress";
import { scrollToId } from "@/utils/motion";

// Where to go next from the bottom of a page. Résumé is among the icons
// beside these (ProfileLinks).
const links = [
  { label: "Projects", href: "/#projects", sectionId: "projects" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "/#contact", sectionId: "contact" },
];

const FooterNav = () => {
  const pathname = usePathname();

  // On the homepage a plain click scrolls like the navbar's tabs; a modified
  // one keeps the browser's behaviour.
  const handleClick = (e, sectionId) => {
    if (!sectionId || pathname !== "/") return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    scrollToId(sectionId);
  };

  return (
    <nav aria-label="Footer">
      <ul className="flex items-center gap-5">
        {links.map(({ label, href, sectionId }) => (
          <li key={label}>
            <ProgressLink
              href={href}
              onClick={(e) => handleClick(e, sectionId)}
              className="text-text-muted hover:text-text-primary block py-2 text-sm transition-colors"
            >
              {label}
            </ProgressLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default FooterNav;
