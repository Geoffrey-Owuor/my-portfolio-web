import { useEffect, useRef, useState } from "react";
import { useFocusTrapping } from "./useFocusTrapping";

// Open state and keys for a button that drops down a role="menu". Put
// `containerRef` on the element around both, and `onMenuKeyDown` on the menu.
// Escape and a click outside close it, Tab stays inside, and the arrow keys,
// Home and End move between its items. The item marked `data-autofocus` gets
// focus on opening. For a form field that picks a value, use SelectMenu.
export const useDropdownMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const closeMenu = () => setIsOpen(false);
  const toggleMenu = () => setIsOpen((previous) => !previous);

  useFocusTrapping(containerRef, isOpen, closeMenu);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const onMenuKeyDown = (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const items = [
      ...event.currentTarget.querySelectorAll('[role^="menuitem"]'),
    ];
    const current = items.indexOf(document.activeElement);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) %
            items.length;
    items[next]?.focus();
  };

  return { isOpen, containerRef, closeMenu, toggleMenu, onMenuKeyDown };
};
