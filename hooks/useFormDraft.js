import { useCallback, useEffect, useRef } from "react";
import { useUnsavedChanges } from "./useUnsavedChanges";

const SAVE_DELAY_MS = 400;

// localStorage can throw (private windows, blocked site data). A draft is a
// convenience, so failing to keep one is never an error.
const storage = {
  read: (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  write: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};

// For lists that act on an item without opening its form: whether this browser
// holds unsaved edits to it, and dropping them once the item is gone.
export const hasStoredDraft = (key) => storage.read(key) !== null;
export const clearStoredDraft = (key) => storage.remove(key);

// Keeps a form's unsaved values in localStorage, so an expired session's
// redirect to /login or a closed tab doesn't lose the writing. Restores them on
// mount and calls `onRestore`. A form back at its starting values has no draft.
// A draft counts as unsaved changes, and one still waiting out the save delay
// is written straight away when the form closes or the page unloads.
export const useFormDraft = (key, formData, setFormData, onRestore) => {
  const initialRef = useRef(JSON.stringify(formData));
  // The values already dealt with: those the form opened with, then each edit.
  const seenRef = useRef(formData);
  const timerRef = useRef(null);
  const onRestoreRef = useRef(onRestore);
  // The save still waiting out its delay, if any.
  const pendingSaveRef = useRef(null);

  useEffect(() => {
    const saved = storage.read(key);
    if (!saved) return;
    if (saved === initialRef.current) {
      storage.remove(key);
      return;
    }

    try {
      // Over the starting values: a draft from before a field existed must
      // not blank it.
      setFormData({ ...JSON.parse(initialRef.current), ...JSON.parse(saved) });
      onRestoreRef.current?.();
    } catch {
      storage.remove(key);
    }
  }, [key, setFormData]);

  useEffect(() => {
    // Nothing typed yet. Saving here would let a form that closes straight
    // away remove the draft it was about to restore.
    if (seenRef.current === formData) return;
    seenRef.current = formData;

    const save = () => {
      pendingSaveRef.current = null;
      const current = JSON.stringify(formData);
      if (current === initialRef.current) storage.remove(key);
      else storage.write(key, current);
    };
    pendingSaveRef.current = save;
    timerRef.current = setTimeout(save, SAVE_DELAY_MS);

    return () => clearTimeout(timerRef.current);
  }, [key, formData]);

  useEffect(() => {
    const flush = () => pendingSaveRef.current?.();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  const clearDraft = useCallback(() => {
    clearTimeout(timerRef.current);
    pendingSaveRef.current = null;
    storage.remove(key);
  }, [key]);

  const discardDraft = useCallback(() => {
    clearDraft();
    setFormData(JSON.parse(initialRef.current));
  }, [clearDraft, setFormData]);

  const hasDraft = JSON.stringify(formData) !== initialRef.current;
  useUnsavedChanges(hasDraft);

  return {
    hasDraft,
    clearDraft,
    discardDraft,
  };
};
