"use client";

import { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { GitHubIcon } from "@/components/Icons/BrandIcons";
import { Menu, X, ArrowUpRight, Search, ChevronLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { ProgressLink, useProgressRouter } from "../Modules/RouteProgress";
import ThemeToggleCompact from "../Theme/ThemeToggleCompact";
import FontSwitcher from "../Modules/FontSwitcher";
import { useHideScrollbar } from "@/hooks/useHideScrollbar";
import { useFocusTrapping } from "@/hooks/useFocusTrapping";
import { sections } from "./sections";
import { GITHUB_URL, RESUME_URL } from "@/utils/links";
import CommandPalette from "../Modules/CommandPalette";
import Tooltip from "../Modules/Tooltip";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { scrollToId } from "@/utils/motion";

// Section links double as scroll-spy targets (see components/Home/sections.js).
// Where the navbar's back button leads from each page: the page above it,
// not the browser's history, so it also works for someone who arrived from a
// shared link. None on the homepage.
const getBackTarget = (pathname) => {
  if (pathname === "/") return null;
  if (pathname.startsWith("/projects/")) {
    return { href: "/#projects", label: "Back to projects" };
  }
  if (pathname.startsWith("/blog/")) {
    return { href: "/blogs", label: "Back to blogs" };
  }
  return { href: "/", label: "Back home" };
};

// `blogs` is a route, not a section, so it is matched against the pathname
// instead.
const navLinks = sections.filter((section) => section.nav !== false);

const Wordmark = () => (
  <span className="text-text-primary font-mono text-[17px] font-medium">
    Jeff
  </span>
);

// Every tab in the command bar: a transparent hit area above the single
// sliding pill, which NavBar renders once per list.
// Real links, so a tab can be middle-clicked or opened in a new tab.
const Tab = ({
  isActive,
  href,
  onClick,
  as: Component = Link,
  className = "",
  children,
}) => (
  <li className={`relative ${className}`}>
    <Component
      href={href}
      onClick={onClick}
      aria-current={isActive ? "true" : undefined}
      className={`rounded-control relative block cursor-pointer px-3 py-1.5 text-sm transition-colors ${
        isActive
          ? "text-text-primary"
          : "text-text-muted hover:text-text-primary"
      }`}
    >
      {children}
    </Component>
  </li>
);

// Reading progress through the page, drawn along the header's bottom edge.
const ScrollProgress = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothed = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 40,
    mass: 0.3,
  });
  // Progress can land a hair above 1 (fractional scroll offsets, spring
  // settling), which pushes the full-width bar past the viewport and adds a
  // horizontal scrollbar — and that scrollbar changes the scroll range, so
  // the bar shrinks, the scrollbar goes, and it loops. Keep it within 0–1.
  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  const eased = useTransform(smoothed, clamp);
  // Reduced motion: the bar follows the scroll position exactly, no spring.
  const direct = useTransform(scrollYProgress, clamp);

  return (
    <motion.span
      aria-hidden="true"
      style={{ scaleX: prefersReducedMotion ? direct : eased }}
      className="bg-accent pointer-events-none absolute right-0 bottom-0 left-0 h-px origin-left"
    />
  );
};

const NavBar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // "⌘K" on Apple platforms, "Ctrl K" elsewhere — resolved after mount so
  // the server-rendered label never mismatches.
  const [shortcutLabel, setShortcutLabel] = useState("Ctrl K");

  const [activeId, setActiveId] = useState("");

  const pathname = usePathname();
  const router = useProgressRouter();

  // derived state to check if we are in the homepage
  const isInHome = pathname === "/";
  const backTarget = getBackTarget(pathname);

  // On /blogs the pill parks on the Blogs tab; anywhere else off-home nothing
  // is active until the user navigates back to a section.
  const activeKey = useMemo(() => {
    if (pathname === "/blogs") return "blogs";
    if (pathname === RESUME_URL) return "resume";
    return isInHome ? activeId : "";
  }, [pathname, isInHome, activeId]);

  // The pill is placed from the active tab's offset within the list. A shared
  // layout animation measures against the page, so in this sticky bar a route
  // change that resets the scroll made the pill fly in from far below. The
  // observer catches width changes from the font switcher and breakpoints.
  const tabListRef = useRef(null);
  const [pill, setPill] = useState(null);

  useLayoutEffect(() => {
    const list = tabListRef.current;
    if (!list) return;

    const placePill = () => {
      const tab = list.querySelector('[aria-current="true"]');
      // A tab with no width is in a hidden bar (below lg, or measured
      // mid-layout): drawing the pill there would leave its border as a
      // stray line at the left edge.
      if (!tab || tab.getBoundingClientRect().width === 0) {
        setPill(null);
        return;
      }

      const tabBox = tab.getBoundingClientRect();
      setPill({
        x: tabBox.left - list.getBoundingClientRect().left,
        width: tabBox.width,
      });
    };

    placePill();
    const observer = new ResizeObserver(placePill);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeKey]);

  // One rAF-throttled listener drives the scroll-spy. Sections are looked up
  // per tick rather than observed once, because they stream in behind
  // <Suspense> and replace their skeletons.
  useEffect(() => {
    let queued = false;

    const measure = () => {
      queued = false;

      if (!isInHome) {
        setActiveId("");
        return;
      }

      // Whichever section straddles the viewport midline is the active one.
      const midline = window.innerHeight / 2;
      let current = "";

      for (const link of sections) {
        const node = document.getElementById(link.id);
        if (!node) continue;

        const { top, bottom } = node.getBoundingClientRect();
        if (top <= midline && bottom > midline) {
          current = link.id;
          break;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isInHome, pathname]);

  const handleNavbarRouting = (route) => {
    router.push(route);
  };

  // Wordmark/section links always render as a <Link href="/#id"> (a real
  // anchor, for accessibility/middle-click/new-tab), but a plain left click is
  // intercepted: on the homepage it goes through the same explicit
  // smooth-scroll path as the tabs — native fragment navigation would
  // otherwise scroll instantly (there's deliberately no CSS scroll-smooth, so
  // Next's own hash-scroll after a route change stays instant) — and elsewhere it routes client-side to the section.
  //
  // The markup must NOT branch on `isInHome`: the homepage is prerendered at
  // build time where usePathname() reports "/index", not "/", so any
  // home-only markup mismatches on hydration and React re-renders the whole
  // document (a full white frame in Chrome).
  const handleSectionLinkClick = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();

    if (!isInHome) {
      handleNavbarRouting(`/#${id}`);
      return;
    }

    scrollToId(id);
  };

  // Function to explicitly close the mobile menu (used for link clicks)
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  // Ref for the sidebar menu
  const menuRef = useRef(null);

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcutLabel("⌘K");

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsMenuOpen(false);
        setIsPaletteOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeSection = sections.find((section) => section.id === activeKey);

  // Run scrollbar hook to hide scrollbar when sidebar is open
  useHideScrollbar(isMenuOpen);

  // Hook to handle Focus Trapping inside the mobile menu
  useFocusTrapping(menuRef, isMenuOpen, closeMenu);

  // Function to toggle the mobile menu
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      {/* ── Desktop: full-width sticky command bar; the page scrolls beneath
          its solid bar. Deliberately unclipped: the theme toggle
          hangs its tooltip below the bar, so no `overflow-hidden` here. ── */}
      <nav
        aria-label="Main"
        className="border-border-rule bg-surface z-header sticky top-0 hidden h-(--header-h) border-b lg:block"
      >
        {/* The page rails run up through the bar, plain (see `page-rail`). */}
        <span aria-hidden="true" className="page-rail page-rail-left" />
        <span aria-hidden="true" className="page-rail page-rail-right" />

        <ScrollProgress />

        {/* Nodes where the bar's bottom border crosses the rails, above the
            progress line so it runs through them. */}
        <span aria-hidden="true" className="rail-span -bottom-px h-px" />

        <div className="container-page flex h-full items-center justify-between gap-3">
          {/* Left cluster. Each divider sits 16px from the words on both
              sides: a tab's own 12px padding plus 4px of margin. */}
          <div className="flex items-center">
            {/* Wordmark */}
            <Link
              href="/#home"
              onClick={(e) => handleSectionLinkClick(e, "home")}
            >
              <Wordmark />
            </Link>

            {/* Tabs — the sliding pill tracks the section under the viewport midline */}
            <ul
              ref={tabListRef}
              className="relative ml-5 flex items-center gap-0.5"
            >
              {pill && (
                <motion.li
                  aria-hidden="true"
                  initial={false}
                  animate={pill}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="bg-surface-raised border-border-subtle rounded-control absolute inset-y-0 left-0 border"
                />
              )}

              {navLinks.map((link) => (
                <Tab
                  key={link.id}
                  isActive={activeKey === link.id}
                  href={link.href}
                  onClick={(e) => handleSectionLinkClick(e, link.id)}
                >
                  {link.label}
                </Tab>
              ))}

              {/* Blogs and Résumé need the room from xl up; below it they're
                  in the command palette. */}

              <Tab
                as={ProgressLink}
                className="hidden xl:block"
                isActive={activeKey === "blogs"}
                href="/blogs"
                onClick={(e) => {
                  if (pathname === "/blogs") e.preventDefault();
                }}
              >
                Blogs
              </Tab>

              <Tab
                as={ProgressLink}
                className="hidden xl:block"
                isActive={activeKey === "resume"}
                href={RESUME_URL}
                onClick={(e) => {
                  if (pathname === RESUME_URL) e.preventDefault();
                }}
              >
                Résumé
              </Tab>
            </ul>
          </div>

          {/* Right cluster */}
          <div className="flex shrink-0 items-center gap-2">
            {backTarget && (
              <Tooltip label={backTarget.label}>
                <ProgressLink
                  href={backTarget.href}
                  aria-label={backTarget.label}
                  className="text-text-muted hover:text-text-primary hover:bg-surface-raised rounded-control flex h-9 w-9 items-center justify-center transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </ProgressLink>
              </Tooltip>
            )}
            <Tooltip label="Search" shortcut={shortcutLabel}>
              <button
                type="button"
                onClick={() => setIsPaletteOpen(true)}
                aria-label="Open command palette"
                aria-haspopup="dialog"
                className="text-text-muted hover:text-text-primary hover:bg-surface-raised rounded-control flex h-9 w-9 cursor-pointer items-center justify-center transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
            </Tooltip>
            <div className="text-text-muted hover:bg-surface-raised rounded-control flex h-9 w-9 items-center justify-center transition-colors">
              <FontSwitcher />
            </div>
            <div className="text-text-muted hover:bg-surface-raised rounded-control flex h-9 w-9 items-center justify-center transition-colors">
              <ThemeToggleCompact />
            </div>

            <a
              href={GITHUB_URL}
              aria-label="GitHub Portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-text-primary text-surface rounded-control flex items-center gap-2 px-3 py-2 text-sm transition-opacity hover:opacity-90"
            >
              <GitHubIcon className="h-4 w-4 shrink-0" />
              {/* The tabs need the room between lg and xl. */}
              <span className="hidden xl:inline">GitHub</span>
            </a>
          </div>
        </div>
      </nav>

      {/* ── Mobile: the same sticky, blurred bar, without the tabs. ── */}
      <header className="border-border-rule bg-surface z-header sticky top-0 flex h-(--header-h) items-center justify-between border-b px-3 lg:hidden">
        <ScrollProgress />

        {/* min-w-0 + truncate: a long section label ("05 Experience") used to
            push the icon cluster past the screen edge on narrow phones,
            widening the whole document. */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            onClick={toggleMenu}
            className="text-text-muted hover:bg-surface-raised rounded-control shrink-0 p-2 transition"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <Menu className="h-6 w-6" />
          </button>

          <Link
            href="/#home"
            onClick={(e) => handleSectionLinkClick(e, "home")}
            className="shrink-0"
          >
            <Wordmark />
          </Link>

          {/* The mobile header has no tabs, so it names the section in view */}
          <AnimatePresence mode="wait" initial={false}>
            {activeSection && (
              <motion.span
                key={activeSection.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="text-text-muted min-w-0 truncate font-mono text-xs"
              >
                {activeSection.label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {backTarget && (
            <ProgressLink
              href={backTarget.href}
              aria-label={backTarget.label}
              className="text-text-muted hover:bg-surface-raised rounded-control flex size-9 items-center justify-center transition-colors sm:size-10"
            >
              <ChevronLeft className="h-5 w-5" />
            </ProgressLink>
          )}
          <button
            type="button"
            onClick={() => setIsPaletteOpen(true)}
            aria-label="Open command palette"
            aria-haspopup="dialog"
            className="text-text-muted hover:bg-surface-raised rounded-control flex size-9 items-center justify-center transition-colors sm:size-10"
          >
            <Search className="h-5 w-5" />
          </button>
          <div className="text-text-muted hover:bg-surface-raised rounded-control flex size-9 items-center justify-center transition-colors sm:size-10">
            <FontSwitcher />
          </div>

          <div className="text-text-muted hover:bg-surface-raised rounded-control flex size-9 items-center justify-center transition-colors sm:size-10">
            <ThemeToggleCompact tooltipSide="left" />
          </div>

          <a
            href={GITHUB_URL}
            aria-label="GitHub Portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control flex size-9 items-center justify-center transition-colors sm:size-10"
          >
            <GitHubIcon className="h-5 w-5 shrink-0" />
          </a>
        </div>
      </header>

      {/* Overlay - appears when menu is open */}
      <div
        className={`z-drawer fixed inset-0 bg-black/50 transition-all duration-200 lg:hidden dark:bg-black/60 ${
          isMenuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Mobile Menu Drawer - slides from left to right */}
      <div
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        // Off-screen isn't enough: its links would stay in the tab order.
        inert={!isMenuOpen}
        // A column: the header and the GitHub link keep their height and the
        // links take what is left, scrolling when a short screen can't fit them.
        className={`bg-surface z-drawer fixed top-0 bottom-0 left-0 flex w-72 transform flex-col shadow-2xl transition-all duration-200 ease-in-out lg:hidden ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Menu Header */}
        <div className="border-border-subtle flex shrink-0 items-center justify-between border-b px-8 py-4">
          <span className="text-text-primary font-mono text-xl font-medium">
            Menu
          </span>

          <button
            onClick={closeMenu}
            className="text-text-muted hover:bg-surface-raised rounded-control p-2 transition"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile Navigation Links */}
        <ul className="scrollbar-slim flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-6">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                onClick={(e) => {
                  handleSectionLinkClick(e, link.id);
                  closeMenu();
                }}
                className={`rounded-control block w-full px-4 py-3 text-base transition-colors ${
                  activeKey === link.id
                    ? "bg-surface-raised text-text-primary"
                    : "text-text-muted hover:bg-surface-raised hover:text-text-primary"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            {pathname === "/blogs" ? (
              <span className="bg-surface-raised text-text-primary rounded-control block w-full px-4 py-3 text-base">
                Blogs
              </span>
            ) : (
              <ProgressLink
                href="/blogs"
                onClick={closeMenu}
                className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control block w-full px-4 py-3 text-base transition-colors"
              >
                Blogs
              </ProgressLink>
            )}
          </li>
          <li>
            {pathname === RESUME_URL ? (
              <span className="bg-surface-raised text-text-primary rounded-control block w-full px-4 py-3 text-base">
                Résumé
              </span>
            ) : (
              <ProgressLink
                href={RESUME_URL}
                onClick={closeMenu}
                className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control block w-full px-4 py-3 text-base transition-colors"
              >
                Résumé
              </ProgressLink>
            )}
          </li>
        </ul>

        {/* Mobile GitHub Link (In mobile sidebar) */}
        <div className="border-border-subtle shrink-0 border-t px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="bg-text-primary text-surface rounded-control flex items-center justify-center gap-1.5 px-4 py-3 transition-opacity hover:opacity-90"
          >
            GitHub Portfolio
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
      />
    </>
  );
};

export default NavBar;
