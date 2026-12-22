"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

const GAP = 6;
const EDGE = 12;
const MAX_HEIGHT = 320;
const TYPEAHEAD_RESET_MS = 600;

// Puts the fixed list against its trigger: below when it fits there or there's
// more room below, otherwise above. It scrolls when neither side fits it all.
const placeList = (trigger, list) => {
  const rect = trigger.getBoundingClientRect();
  const viewportHeight = document.documentElement.clientHeight;
  const below = viewportHeight - rect.bottom - GAP - EDGE;
  const above = rect.top - GAP - EDGE;
  const borders = list.offsetHeight - list.clientHeight;
  const wanted = Math.min(list.scrollHeight + borders, MAX_HEIGHT);
  const opensDown = below >= wanted || below >= above;

  Object.assign(list.style, {
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    top: opensDown ? `${rect.bottom + GAP}px` : "auto",
    bottom: opensDown ? "auto" : `${viewportHeight - rect.top + GAP}px`,
    maxHeight: `${Math.max(Math.min(wanted, opensDown ? below : above), 0)}px`,
  });
};

// The app's form drop-down, used instead of a native <select>. `options` are
// { id, label }; `emptyLabel` adds a first choice that clears the value, and
// `placeholder` shows when nothing is chosen. `renderIcon(id)` puts an icon
// before each label, and `noteFor(id)` a short note after it in the list. `onChange` gets the same { target: { name, value } } as a
// native control's event. `className` styles the closed field.
//
// Focus stays on the field while the list is open (aria-activedescendant), so
// it needs no focus trap. The list is a popover: it renders in the top layer,
// where a scrolling modal can't clip it, but stays inside the dialog in the DOM
// so screen readers can reach it.
const SelectMenu = ({
  id,
  name,
  value,
  onChange,
  options,
  emptyLabel,
  placeholder,
  renderIcon,
  noteFor,
  className = "",
  ...aria
}) => {
  const listId = useId();
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const typedRef = useRef({ text: "", at: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const items = emptyLabel
    ? [{ id: "", label: emptyLabel }, ...options]
    : options;
  const selectedIndex = items.findIndex((item) => item.id === value);
  const selected = items[selectedIndex];
  const optionId = (index) => `${listId}-${index}`;

  // Nothing is highlighted (-1) until something is chosen, so opening the list
  // and tabbing on can't pick the first option by accident.
  const open = (index = selectedIndex) => {
    typedRef.current = { text: "", at: 0 };
    setActiveIndex(index);
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);

  const choose = (index) => {
    close();
    const item = items[index];
    if (item && item.id !== value) {
      onChange({ target: { name, value: item.id } });
    }
  };

  const moveTo = (index) => {
    setActiveIndex(index);
    listRef.current?.children[index]?.scrollIntoView({ block: "nearest" });
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    const trigger = triggerRef.current;
    const list = listRef.current;

    // Without popover support the list is still fixed, only not in the top
    // layer. It may already be showing if it reopened while fading out.
    if (list.showPopover && !list.matches(":popover-open")) list.showPopover();
    placeList(trigger, list);
    list
      .querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });

    const reposition = (event) => {
      if (event.target !== list) placeList(trigger, list);
    };
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [isOpen]);

  // Caught on the way down, so Escape or a click outside closes only the list
  // and never reaches the modal around it (its focus trap, its backdrop).
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
    };
    const handlePressOutside = (event) => {
      if (
        triggerRef.current?.contains(event.target) ||
        listRef.current?.contains(event.target)
      ) {
        return;
      }
      event.stopPropagation();
      setIsOpen(false);
    };

    window.addEventListener("keydown", handleEscape, true);
    window.addEventListener("pointerdown", handlePressOutside, true);
    return () => {
      window.removeEventListener("keydown", handleEscape, true);
      window.removeEventListener("pointerdown", handlePressOutside, true);
    };
  }, [isOpen]);

  // Typing jumps to the next label that starts with it; repeating one letter
  // steps through the labels that share it.
  const typeAhead = (key, now) => {
    const typed = typedRef.current;
    const text = (
      now - typed.at < TYPEAHEAD_RESET_MS ? typed.text + key : key
    ).toLowerCase();
    typedRef.current = { text, at: now };

    const repeated = [...text].every((letter) => letter === text[0]);
    const search = repeated ? text[0] : text;
    const from = isOpen ? activeIndex : selectedIndex;
    const start = repeated ? from + 1 : Math.max(from, 0);
    for (let step = 0; step < items.length; step++) {
      const index = (start + step) % items.length;
      if (items[index].label.toLowerCase().startsWith(search)) return index;
    }
    return -1;
  };

  const handleKeyDown = (event) => {
    const { key, altKey, ctrlKey, metaKey } = event;
    if (ctrlKey || metaKey) return;

    const last = items.length - 1;
    const isTyping =
      typedRef.current.text &&
      event.timeStamp - typedRef.current.at < TYPEAHEAD_RESET_MS;

    if (key.length === 1 && !altKey && (key !== " " || isTyping)) {
      event.preventDefault();
      const index = typeAhead(key, event.timeStamp);
      if (index === -1) return;
      if (isOpen) {
        moveTo(index);
      } else {
        const typed = typedRef.current;
        open(index);
        typedRef.current = typed;
      }
      return;
    }

    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        open();
      } else if (key === "Home" || key === "End") {
        event.preventDefault();
        open(key === "Home" ? 0 : last);
      }
      return;
    }

    // Tab picks the highlighted option and moves on, like a native select.
    if (key === "Tab") {
      choose(activeIndex);
      return;
    }
    if (key === "Enter" || key === " " || (key === "ArrowUp" && altKey)) {
      event.preventDefault();
      choose(activeIndex);
      return;
    }

    const next = {
      ArrowDown: Math.min(activeIndex + 1, last),
      ArrowUp: Math.max(activeIndex - 1, 0),
      Home: 0,
      End: last,
    }[key];
    if (next === undefined) return;
    event.preventDefault();
    moveTo(next);
  };

  // An option without an icon keeps the space, so the labels line up.
  const iconSlot = (iconId) =>
    renderIcon && (
      <span
        aria-hidden="true"
        className="text-text-primary flex size-5 shrink-0 items-center justify-center"
      >
        {iconId ? renderIcon(iconId) : null}
      </span>
    );

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={
          isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined
        }
        {...aria}
        onClick={(event) => {
          // Safari doesn't focus a clicked button.
          event.currentTarget.focus();
          if (isOpen) close();
          else open();
        }}
        onKeyDown={handleKeyDown}
        // Firefox clicks a button on Space's keyup, which would undo the
        // keydown above.
        onKeyUp={(event) => event.key === " " && event.preventDefault()}
        onBlur={close}
        className={`flex cursor-pointer items-center gap-3 text-left ${className}`}
      >
        {selected?.id ? iconSlot(selected.id) : null}
        <span
          className={`min-w-0 flex-1 truncate ${selected?.id ? "" : "text-text-muted"}`}
        >
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={`text-text-muted h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={listRef}
            id={listId}
            popover="manual"
            role="listbox"
            aria-labelledby={id}
            tabIndex={-1}
            // Keeps focus on the field, whose blur closes the list.
            onMouseDown={(event) => event.preventDefault()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            className="bg-surface border-border-subtle z-raised rounded-card scrollbar-slim fixed inset-auto m-0 overflow-y-auto overscroll-contain border p-1.5 shadow-lg"
          >
            {items.map((item, index) => {
              const isSelected = index === selectedIndex;
              const note = noteFor?.(item.id);
              return (
                <div
                  key={item.id}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => choose(index)}
                  className={`rounded-control flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm transition-colors pointer-coarse:min-h-11 ${
                    index === activeIndex ? "bg-surface-raised" : ""
                  } ${
                    index === activeIndex || isSelected
                      ? "text-text-primary"
                      : "text-text-muted"
                  }`}
                >
                  {iconSlot(item.id)}
                  <span className="min-w-0 flex-1">{item.label}</span>
                  {note && (
                    <span className="text-text-muted shrink-0 text-xs">
                      {note}
                    </span>
                  )}
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SelectMenu;
