"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import Tooltip from "../Modules/Tooltip";
import { useEffect } from "react";

export default function ThemeToggleCompact() {
  const { setTheme, resolvedTheme } = useTheme();

  // UseEffect for automatically switching (fast switch) a theme when D key is pressed
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Ignore if user is typing in an input, textarea, or contenteditable element
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target.isContentEditable
      ) {
        return;
      }
      if (e.key === "d" || e.key === "D") {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [setTheme, resolvedTheme]);

  // Check the resolved theme - to show correct theme on initial render
  const isDark = resolvedTheme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <Tooltip label="Toggle Mode" shortcut="D">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control p-2 transition-colors"
      >
        {/* Render BOTH icons. Use Tailwind's dark: modifier to let CSS handle visibility instantly */}
        <Sun className="block h-6 w-6 lg:h-5 lg:w-5 dark:hidden" />
        <Moon className="hidden h-6 w-6 lg:h-5 lg:w-5 dark:block" />
      </button>
    </Tooltip>
  );
}
