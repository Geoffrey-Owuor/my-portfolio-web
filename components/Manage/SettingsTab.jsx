"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CircleOff, RotateCcw } from "lucide-react";
import apiClient from "@/lib/AxiosClient";
import { useFestivity } from "@/hooks/useFestivity";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { FESTIVITIES, getFestivity, localDay } from "@/utils/festivities";
import { EFFECTS } from "../Festive/effects";
import FestiveCanvas from "../Festive/FestiveCanvas";
import RuleDecoration from "../Festive/RuleDecoration";
import HeroBot from "../Home/HeroBot";
import { useToast } from "../Modules/Toaster";

// What a card shows: a still frame of the effect.
const Thumbnail = ({ effectId }) => {
  const { motion, decoration } = EFFECTS[effectId];
  return (
    <>
      {motion && (
        <div className="absolute inset-0">
          <FestiveCanvas effectId={effectId} state="still" />
        </div>
      )}
      <div className="absolute inset-x-0 top-12">
        <RuleDecoration kind={decoration} paused bot={false} />
      </div>
    </>
  );
};

// The chosen effect playing over a sketch of the hero, in the site's current
// theme. Reduced motion gets a still frame.
const Stage = ({ effectId, emptyText }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [run, setRun] = useState(0);
  const effect = effectId ? EFFECTS[effectId] : null;

  return (
    <div className="border-border-subtle bg-surface rounded-card relative isolate h-72 overflow-hidden border">
      {effect?.motion && (
        <div className="absolute inset-0 -z-10">
          <FestiveCanvas
            key={`${effectId}-${run}`}
            effectId={effectId}
            state={prefersReducedMotion ? "still" : "playing"}
          />
        </div>
      )}
      <div className="px-6 pt-9">
        <p className="text-text-primary font-semibold">Homepage preview</p>
        <p className="text-text-muted text-sm">
          {effectId ? getFestivity(effectId).label : emptyText}
        </p>
      </div>
      {/* As in the hero: lights hang from the top, diyas stand on the band. */}
      <div
        className={`absolute inset-x-0 ${
          effect?.decoration === "diyas" ? "bottom-10" : "top-0"
        }`}
      >
        <RuleDecoration kind={effect?.decoration} />
      </div>
      <div className="border-border-rule bg-surface bg-hatch absolute inset-x-0 bottom-6 h-4 border-y">
        <HeroBot costume={getFestivity(effectId)?.costume} />
      </div>
      {effect?.duration && !prefersReducedMotion && (
        <button
          type="button"
          onClick={() => setRun((current) => current + 1)}
          className="border-border-subtle bg-surface text-text-muted hover:border-accent hover:text-accent rounded-control absolute top-4 right-4 inline-flex cursor-pointer items-center gap-2 border px-3 py-1.5 text-sm font-medium transition-colors"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Replay
        </button>
      )}
    </div>
  );
};

const Option = ({ name, value, checked, onChange, label, note, children }) => (
  <label className="border-border-subtle bg-surface has-checked:border-accent has-checked:ring-accent has-focus-visible:outline-accent hover:border-accent rounded-card flex cursor-pointer flex-col overflow-hidden border transition-colors has-checked:ring-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
    <span
      aria-hidden="true"
      className="border-border-subtle text-text-muted relative flex h-28 items-center justify-center overflow-hidden border-b"
    >
      {children}
    </span>
    <span className="flex items-start gap-3 p-3">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="accent-accent mt-0.5 h-4 w-4 shrink-0 focus:outline-none"
      />
      <span className="min-w-0">
        <span className="text-text-primary block text-sm font-semibold">
          {label}
        </span>
        <span className="text-text-muted block text-xs">{note}</span>
      </span>
    </span>
  </label>
);

// Site-wide settings. The festive effect is the only one so far: the owner
// picks Off, Auto or one effect, sees it play, and then saves.
const FestivitySettings = ({ saved }) => {
  const router = useRouter();
  const toast = useToast();
  const groupName = useId();
  const untilId = useId();
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);

  // What this browser would show now, were the draft saved. The end date is
  // left out: an effect that has ended can still be previewed.
  const [preview, setPreview] = useState({ mode: saved.mode, until: null });
  const shown = useFestivity(preview);

  const choose = (mode) => {
    setDraft((current) => ({
      mode,
      until: getFestivity(mode) ? current.until : null,
    }));
    setPreview({ mode, until: null });
  };

  const dirty = draft.mode !== saved.mode || draft.until !== saved.until;
  useUnsavedChanges(dirty || saving);

  const isEffect = Boolean(getFestivity(draft.mode));
  const ended = draft.until && draft.until < localDay(new Date());

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiClient.put("/manage/festivity", draft);
      toast.success("The homepage will show it on the next visit.", {
        title: "Festive effect saved",
        id: "festivity",
      });
      router.refresh();
    } catch (error) {
      console.error("Failed to save the festive effect:", error);
      toast.error(
        error.response?.data?.message ?? "Please try again in a moment.",
        { title: "Couldn't save the festive effect", id: "festivity" },
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save}>
      <h2 className="text-text-primary text-h3 font-semibold">
        Festive effect
      </h2>
      <p className="text-text-muted mt-1 mb-4 text-sm">
        One effect at a time, behind the homepage&apos;s hero. Choosing one here
        only previews it until you save.
      </p>

      <Stage
        effectId={shown}
        emptyText={
          draft.mode === "auto"
            ? "Nothing is scheduled for today."
            : "No festive effect."
        }
      />

      <fieldset className="mt-6">
        <legend className="sr-only">Festive effect</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Option
            name={groupName}
            value="off"
            checked={draft.mode === "off"}
            onChange={choose}
            label="Off"
            note="No effect"
          >
            <CircleOff className="h-8 w-8" />
          </Option>
          <Option
            name={groupName}
            value="auto"
            checked={draft.mode === "auto"}
            onChange={choose}
            label="Auto"
            note="Follows the dates below"
          >
            <CalendarDays className="h-8 w-8" />
          </Option>
          {FESTIVITIES.map(({ id, label, when }) => (
            <Option
              key={id}
              name={groupName}
              value={id}
              checked={draft.mode === id}
              onChange={choose}
              label={label}
              note={when}
            >
              <Thumbnail effectId={id} />
            </Option>
          ))}
        </div>
      </fieldset>

      {isEffect && (
        <div className="mt-6">
          <label
            htmlFor={untilId}
            className="text-text-muted mb-2 block text-sm font-semibold"
          >
            Last day <span className="font-normal">(optional)</span>
          </label>
          <input
            id={untilId}
            type="date"
            value={draft.until ?? ""}
            onChange={(event) =>
              setDraft({ ...draft, until: event.target.value || null })
            }
            aria-describedby={`${untilId}-hint`}
            className="border-border-subtle bg-surface-raised text-text-primary focus:border-accent rounded-field border px-4 py-3 text-sm transition-colors focus:outline-none dark:[color-scheme:dark]"
          />
          <p
            id={`${untilId}-hint`}
            className={`mt-1.5 text-sm ${ended ? "text-danger" : "text-text-muted"}`}
          >
            {ended
              ? "That day has passed, so visitors won't see the effect."
              : "Leave it empty to keep the effect until you change it."}
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!dirty || saving}
          className="bg-text-primary text-surface rounded-field cursor-pointer px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {dirty && !saving && (
          <button
            type="button"
            onClick={() => {
              setDraft(saved);
              setPreview({ mode: saved.mode, until: null });
            }}
            className="text-text-muted hover:text-text-primary rounded-field cursor-pointer px-3 py-3 text-sm font-semibold transition-colors"
          >
            Discard
          </button>
        )}
      </div>
    </form>
  );
};

// `festivity` is null when it couldn't be read.
const SettingsTab = ({ festivity }) =>
  festivity ? (
    <FestivitySettings saved={festivity} />
  ) : (
    <p className="border-border-subtle text-danger rounded-card border border-dashed px-5 py-8 text-center text-sm">
      Couldn&apos;t load the settings. Please reload and try again.
    </p>
  );

export default SettingsTab;
