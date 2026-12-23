"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Contact } from "lucide-react";
import { useDropdownMenu } from "@/hooks/useDropdownMenu";
import Tooltip from "../Modules/Tooltip";
import ProfileLink, { profileItems } from "./ProfileLink";

// The hero's contact and profile links, kept within reach in the desktop
// navbar on every page. Same menu look as FontSwitcher beside it. On phones
// the links are at the bottom of the menu drawer instead.
const ContactMenu = () => {
  const { isOpen, containerRef, closeMenu, toggleMenu, onMenuKeyDown } =
    useDropdownMenu();

  return (
    <div className="relative flex" ref={containerRef}>
      <Tooltip label="Contact and profiles" disabled={isOpen}>
        <button
          type="button"
          onClick={toggleMenu}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-label="Contact and profiles"
          className="text-text-muted hover:text-text-primary hover:bg-surface-raised rounded-control flex h-9 w-9 items-center justify-center transition-colors"
        >
          <Contact className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </Tooltip>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            aria-label="Contact and profiles"
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="bg-surface border-border-subtle z-raised rounded-card absolute top-full right-0 mt-2 w-56 origin-top-right border p-1.5 shadow-lg"
          >
            {profileItems.map((item, index) => (
              <ProfileLink
                key={item.label}
                item={item}
                role="menuitem"
                data-autofocus={index === 0 ? "" : undefined}
                onClick={closeMenu}
                className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-sm transition-colors"
              >
                <item.Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.external && (
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </ProfileLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContactMenu;
