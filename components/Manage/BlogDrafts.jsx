"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PenLine, RefreshCcw, Send, Trash2 } from "lucide-react";
import apiClient from "@/lib/AxiosClient";
import { clearStoredDraft, hasStoredDraft } from "@/hooks/useFormDraft";
import { blogFormKey } from "@/utils/blogFields";
import { formatDate } from "@/utils/Helpers";
import ConfirmationDialog from "../Modules/ConfirmationDialog";
import { LoadingCircle } from "../Modules/LoadingCircle";
import { useToast } from "../Modules/Toaster";
import BlogThumb from "./BlogThumb";
import { iconButtonClass } from "./manageLists";

// What a draft still needs before it can be published, or null.
const missingFrom = (draft) => {
  const missing = [
    !draft.has_author && "an author",
    !draft.has_content && "content",
  ].filter(Boolean);
  return missing.length > 0 ? `Needs ${missing.join(" and ")}` : null;
};

const noteClass =
  "border-border-subtle text-text-muted rounded-card border border-dashed p-4 text-sm";

// Unpublished posts, with Publish, Edit and Discard. They load through an API
// route that checks the access token, like the inbox, because /manage's own
// render doesn't. `version` changes when the list should be read again, and
// `onEdit(id, showMissing, focusField)` opens the editor.
const BlogDrafts = ({ version, onReload, onEdit }) => {
  const router = useRouter();
  const toast = useToast();
  // null until the first load; a reload keeps the current list on screen.
  const [drafts, setDrafts] = useState(null);
  const [failed, setFailed] = useState(false);
  // { action: "publish" | "discard", draft } while asking.
  const [confirming, setConfirming] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let current = true;
    apiClient
      .get("/manage/drafts")
      .then(({ data }) => {
        if (!current) return;
        setDrafts(data.drafts);
        setFailed(false);
      })
      .catch((error) => {
        if (!current) return;
        console.error("Error loading the drafts:", error);
        setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [version]);

  // Publishing from here sends the saved text, so a draft with edits that were
  // never saved, or with something missing, goes through the editor instead.
  const askToPublish = (draft) => {
    if (hasStoredDraft(blogFormKey("draft", draft.id))) onEdit(draft.id);
    else if (missingFrom(draft)) onEdit(draft.id, true);
    else setConfirming({ action: "publish", draft });
  };

  const publish = async (id) => {
    const { data: saved } = await apiClient.get(`/manage/drafts/${id}`);
    return apiClient.post("/blogpost", {
      title: saved.blog_title,
      author: saved.blog_author,
      tagline: saved.author_tagline,
      image: saved.blog_image,
      content: saved.blog_content,
      draftId: id,
    });
  };

  const handleConfirm = async () => {
    const { action, draft } = confirming;
    const publishing = action === "publish";
    setConfirming(null);
    setBusy(true);
    try {
      const { data } = publishing
        ? await publish(draft.id)
        : await apiClient.delete(`/manage/drafts/${draft.id}`);
      clearStoredDraft(blogFormKey("draft", draft.id));
      toast.success(data.message, {
        title: publishing ? "Blog published" : "Draft discarded",
      });
      if (publishing) router.refresh();
      onReload();
    } catch (error) {
      console.error(`Couldn't ${action} the draft:`, error);
      toast.error(error.response?.data?.message || error.message, {
        title: `Couldn't ${action} the draft`,
      });
      // Gone already (another tab): stop listing it.
      if (error.response?.status === 404) onReload();
    } finally {
      setBusy(false);
    }
  };

  const renderList = () => {
    if (failed) {
      return (
        <p className={`${noteClass} flex flex-wrap items-center gap-3`}>
          <span className="text-danger">Couldn&apos;t load your drafts.</span>
          <button
            type="button"
            onClick={onReload}
            className="text-text-primary hover:text-accent inline-flex cursor-pointer items-center gap-1.5 underline underline-offset-4 transition-colors"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            Try again
          </button>
        </p>
      );
    }

    // The height of the note below, which is what usually replaces it.
    if (drafts === null) {
      return (
        <div
          role="status"
          aria-label="Loading drafts"
          className={`${noteClass} flex`}
        >
          <div className="flex h-5 w-full items-center" aria-hidden="true">
            <div className="bg-border-subtle rounded-chip h-3.5 w-56 max-w-full animate-pulse" />
          </div>
        </div>
      );
    }

    if (drafts.length === 0) {
      return (
        <p className={noteClass}>
          No drafts. Save one from the editor to finish it later.
        </p>
      );
    }

    return (
      <ul className="space-y-2">
        {drafts.map((draft) => {
          const missing = missingFrom(draft);
          return (
            <li
              key={draft.id}
              data-draft={draft.id}
              className="border-border-subtle bg-surface rounded-card flex flex-col gap-2 border border-dashed p-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <BlogThumb
                title={draft.blog_title}
                src={draft.blog_image}
                onClick={() => onEdit(draft.id, false, "image")}
              />
              <div className="min-w-0 flex-1">
                <p className="text-text-primary line-clamp-2 text-sm font-medium wrap-anywhere">
                  {draft.blog_title}
                </p>
                <p className="text-text-muted mt-1 text-sm">
                  Saved {formatDate(draft.updated_at)}
                  {missing && ` · ${missing}`}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => askToPublish(draft)}
                  aria-label={`Publish ${draft.blog_title}`}
                  className="border-border-subtle text-text-primary hover:bg-surface-raised rounded-control mr-1 inline-flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm font-medium transition-colors"
                >
                  <Send className="h-4 w-4" />
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(draft.id)}
                  aria-label={`Edit draft ${draft.blog_title}`}
                  className={iconButtonClass}
                >
                  <PenLine className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming({ action: "discard", draft })}
                  aria-label={`Discard draft ${draft.blog_title}`}
                  className={`${iconButtonClass} hover:text-danger`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div>
      <h2 className="text-text-primary text-h3 mb-4 font-semibold">Drafts</h2>
      {renderList()}

      {confirming?.action === "publish" && (
        <ConfirmationDialog
          title="Publish blog"
          confirmLabel="Publish"
          message={`Publish "${confirming.draft.blog_title}"? It goes live on the site straight away.`}
          showConfirmation
          onConfirm={handleConfirm}
          onCancel={() => setConfirming(null)}
        />
      )}
      {confirming?.action === "discard" && (
        <ConfirmationDialog
          title="Discard draft"
          confirmLabel="Discard"
          tone="danger"
          message={`Discard "${confirming.draft.blog_title}"? This can't be undone.`}
          showConfirmation
          onConfirm={handleConfirm}
          onCancel={() => setConfirming(null)}
        />
      )}

      {busy && <LoadingCircle />}
    </div>
  );
};

export default BlogDrafts;
