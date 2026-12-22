"use client";

import { cloneElement, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * `:focus-visible` is what separates a keyboard tab-in (show the tooltip) from
 * the focus a mouse click leaves behind (don't: the click already did the
 * thing the tooltip was advertising). Browsers that don't know the selector
 * throw on `matches()`, so there we treat any focus as keyboard focus rather
 * than dropping the hint entirely.
 */
const isFocusVisible = (element) => {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
};

const canHover = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Where the tip sits, the margin that holds it off the control, and the
// offset it fades in from. `left` and `right` are centred on the control's
// height and ignore `align`.
const SIDES = {
  bottom: { box: "top-full", margin: "marginTop", from: { y: -4 } },
  top: { box: "bottom-full", margin: "marginBottom", from: { y: 4 } },
  right: {
    box: "left-full top-1/2 -translate-y-1/2",
    margin: "marginLeft",
    from: { x: -4 },
  },
  left: {
    box: "right-full top-1/2 -translate-y-1/2",
    margin: "marginRight",
    from: { x: 4 },
  },
};

const ALIGNS = {
  center: "left-1/2 -translate-x-1/2",
  start: "left-0",
  end: "right-0",
};

/**
 * The app's only hover/focus hint, used in place of the native `title`
 * tooltip. Wrap one control: `<Tooltip label="Copy email"><button …/></Tooltip>`.
 * The control keeps its own `aria-label`; the tooltip is wired to it through
 * `aria-describedby` while it shows.
 *
 * It shows on hover with a fine pointer and on keyboard focus, never on touch
 * (the control's label covers screen readers), and hides on click. `shortcut`
 * adds a key chip. `side` and `align` place it, and `gap` (px, 8 by default)
 * holds it off the control, for a control that draws past its own box. It
 * hangs off the control, so an ancestor with `overflow-hidden` will clip it.
 * `disabled` holds it back, for a control whose open menu takes its place.
 *
 * `className` goes on the wrapper, an `inline-flex` that is `relative` unless
 * the className positions it (`absolute top-3 right-3`).
 */
const Tooltip = ({
  label,
  shortcut,
  side = "bottom",
  align = "center",
  gap = 8,
  disabled = false,
  className = "",
  children,
}) => {
  const id = useId();
  const [active, setActive] = useState(false);
  const show = active && !disabled;
  // A click hides the hint until the pointer leaves, so it doesn't come
  // straight back while the pointer is still over the control.
  const suppressed = useRef(false);
  const { box, margin, from } = SIDES[side];
  const centredY = side === "left" || side === "right";
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className);

  return (
    <span
      className={`${positioned ? "" : "relative"} inline-flex ${className}`}
      onMouseEnter={() => {
        if (!suppressed.current && canHover()) setActive(true);
      }}
      onMouseLeave={() => {
        suppressed.current = false;
        setActive(false);
      }}
      onFocus={(e) => {
        if (isFocusVisible(e.target)) setActive(true);
      }}
      onBlur={() => setActive(false)}
      onClick={() => {
        suppressed.current = true;
        setActive(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setActive(false);
      }}
    >
      {cloneElement(children, {
        "aria-describedby": show ? id : children.props["aria-describedby"],
      })}
      <AnimatePresence>
        {show && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, ...from }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, ...from }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            style={{ [margin]: gap }}
            className={`z-raised pointer-events-none absolute ${box} ${centredY ? "" : ALIGNS[align]}`}
          >
            <span className="bg-text-primary text-surface rounded-chip flex items-center px-3 py-1.5 text-[13px] font-normal tracking-normal whitespace-nowrap normal-case">
              {label}
              {shortcut && (
                <kbd className="bg-surface/20 rounded-chip ml-2 px-1.5 py-0.5">
                  {shortcut}
                </kbd>
              )}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

export default Tooltip;
