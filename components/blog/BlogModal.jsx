"use client";
import { LoadingCircle } from "../Modules/LoadingCircle";
import ConfirmationDialog from "../Modules/ConfirmationDialog";
import { X } from "lucide-react";
import BlogForm from "./BlogForm";
import BlogFormSkeleton from "../Skeletons/BlogFormSkeleton";
import apiClient from "@/lib/AxiosClient";
import { useEffect, useState, useRef, useId } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import ClientPortal from "../Modules/ClientPortal";
import { useToast } from "../Modules/Toaster";
import { useHideScrollbar } from "@/hooks/useHideScrollbar";
import { useFocusTrapping } from "@/hooks/useFocusTrapping";
import { useBackdropClose } from "@/hooks/useBackdropClose";
import { useFormDraft } from "@/hooks/useFormDraft";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { blogFormKey, validateBlog } from "@/utils/blogFields";

const HEADINGS = {
  new: {
    title: "Write a new blog",
    subtitle: "Share your thoughts with the world",
  },
  draft: {
    title: "Edit the draft",
    subtitle: "Only you can see this until you publish it",
  },
  post: {
    title: "Edit the blog",
    subtitle: "Update your blog content and details",
  },
};

// The form for a new post (`blogInfo` null), a saved draft or a published post.
// Mounted once the text is in hand, so each opening starts from the saved
// values plus any unsaved edits this browser kept.
const BlogEditor = ({
  kind,
  blogInfo,
  defaultAuthor,
  showMissing,
  focusField,
  modalRef,
  onDraftsChange,
  onClose,
}) => {
  const toast = useToast();
  const router = useRouter();
  const isPost = kind === "post";

  const [formData, setFormData] = useState({
    title: blogInfo?.blog_title || "",
    author: blogInfo?.blog_author || defaultAuthor,
    tagline: blogInfo?.author_tagline || "",
    image: blogInfo?.blog_image || "",
    content: blogInfo?.blog_content || "",
  });

  const { hasDraft, clearDraft, discardDraft } = useFormDraft(
    blogFormKey(kind, blogInfo?.blog_id),
    formData,
    setFormData,
    () =>
      toast.info(
        kind === "new"
          ? "Picking up where you left off."
          : `Your unsaved edits to this ${kind} are back.`,
        { id: "blog-draft", title: "Unsaved changes restored" },
      ),
  );

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // One message per invalid field, shown under that field.
  const [errors, setErrors] = useState(() =>
    showMissing ? validateBlog(formData).errors : {},
  );

  useEffect(() => {
    if (!showMissing) return;
    modalRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [showMissing, modalRef]);

  useEffect(() => {
    if (!focusField) return;
    const field = modalRef.current?.querySelector(`[name="${focusField}"]`);
    field?.focus();
    field?.scrollIntoView({ block: "center" });
  }, [focusField, modalRef]);

  useUnsavedChanges(isSubmitting);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const { [name]: _cleared, ...rest } = prev;
      return rest;
    });
  };

  const showErrors = (found) => {
    setErrors(found);
    // After the render that marks the fields invalid.
    setTimeout(() => {
      modalRef.current?.querySelector('[aria-invalid="true"]')?.focus();
    }, 0);
  };

  const handleConfirmSubmit = (e) => {
    e.preventDefault();

    const { errors: found } = validateBlog(formData);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }
    // Publishing is public (and announced to search engines), so it asks
    // first. An edit saves straight away, like the other /manage forms.
    if (isPost) handleSubmit();
    else setShowConfirmDialog(true);
  };

  // Sends the form, then closes the editor. `failTitle` heads the error toast.
  const submit = async (request, { title, failTitle, onDone }) => {
    setIsSubmitting(true);

    try {
      const { data } = await request();
      onDone();
      toast.success(data.message, { title });
      clearDraft();
      onClose();
    } catch (error) {
      console.error("Error saving the blog:", error);

      const fieldErrors = error.response?.data?.errors;
      if (fieldErrors) {
        showErrors(fieldErrors);
        return;
      }

      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to save the blog";

      toast.error(message, {
        title: failTitle,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    setShowConfirmDialog(false);

    if (isPost) {
      return submit(
        () => apiClient.put(`/blogpost/${blogInfo.blog_id}`, formData),
        {
          title: "Blog updated",
          failTitle: "Couldn't update the blog",
          // The route has already refreshed the server cache; this redraws the
          // list and drops stale listings from the client router.
          onDone: () => router.refresh(),
        },
      );
    }
    return submit(
      () =>
        apiClient.post("/blogpost", {
          ...formData,
          draftId: blogInfo?.blog_id ?? null,
        }),
      {
        title: "Blog published",
        failTitle: "Couldn't publish the blog",
        onDone: () => {
          router.refresh();
          if (kind === "draft") onDraftsChange?.();
        },
      },
    );
  };

  const handleSaveDraft = () => {
    const { errors: found } = validateBlog(formData, { draft: true });
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }
    submit(
      () =>
        kind === "draft"
          ? apiClient.put(`/manage/drafts/${blogInfo.blog_id}`, formData)
          : apiClient.post("/manage/drafts", formData),
      {
        title: "Draft saved",
        failTitle: "Couldn't save the draft",
        onDone: () => onDraftsChange?.(),
      },
    );
  };

  return (
    <>
      {/* Both render through their own portals. */}
      {showConfirmDialog && (
        <ConfirmationDialog
          title="Publish blog"
          onConfirm={handleSubmit}
          showConfirmation={showConfirmDialog}
          message="Publish this post? It goes live on the site straight away."
          confirmLabel="Publish"
          onCancel={() => setShowConfirmDialog(false)}
        />
      )}
      {isSubmitting && <LoadingCircle />}

      <BlogForm
        handleConfirmSubmit={handleConfirmSubmit}
        formData={formData}
        handleChange={handleChange}
        errors={errors}
        IsUpdating={isPost}
        isSubmitting={isSubmitting}
        canDiscard={hasDraft}
        onDiscard={discardDraft}
        onSaveDraft={isPost ? undefined : handleSaveDraft}
      />
    </>
  );
};

// Writes a new post, or edits a saved draft or a published post (`kind` and its
// `id`). An edit opens straight away on a skeleton of the form and loads the
// text itself; if that fails, it says so and closes. `showMissing` marks what a
// draft still needs before it can be published, and `focusField` names a field
// to start in. Mounted only while open.
const BlogModal = ({
  kind = "new",
  id = null,
  defaultAuthor = "",
  showMissing = false,
  focusField,
  onDraftsChange,
  onClose,
}) => {
  const toast = useToast();
  const modalRef = useRef(null);
  const titleId = useId();
  const isNew = kind === "new";
  const [blogInfo, setBlogInfo] = useState(null);

  useHideScrollbar(true);
  useFocusTrapping(modalRef, true, onClose);
  const backdropProps = useBackdropClose(onClose);

  // Read through a ref so an inline `onClose` doesn't refetch on each render.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (isNew) return;
    let current = true;

    apiClient
      .get(kind === "draft" ? `/manage/drafts/${id}` : `/manage/blogs/${id}`)
      .then(({ data }) => {
        if (current) setBlogInfo(data);
      })
      .catch((error) => {
        if (!current) return;
        console.error("Error loading the blog:", error);
        toast.error(error.response?.data?.message || error.message, {
          title:
            kind === "draft"
              ? "Couldn't open the draft"
              : "Couldn't open the blog",
        });
        closeRef.current();
      });

    return () => {
      current = false;
    };
  }, [kind, id, isNew, toast]);

  return (
    <ClientPortal>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        {...backdropProps}
        className="z-modal fixed inset-0 flex items-stretch justify-center bg-black/50 sm:items-center dark:bg-black/60"
      >
        <motion.div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          // Full-screen below sm; a centred card from sm up.
          className="border-border-subtle bg-surface sm:rounded-dialog scrollbar-slim h-dvh w-full max-w-4xl overflow-y-auto shadow-2xl sm:mx-4 sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:border"
        >
          <div className="border-border-subtle bg-surface z-raised sticky top-0 border-b px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <h2
                  id={titleId}
                  className="text-text-primary text-2xl font-semibold"
                >
                  {HEADINGS[kind].title}
                </h2>
                <p className="text-text-muted mt-1 text-sm">
                  {HEADINGS[kind].subtitle}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close blog dialog"
                className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control p-2 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {isNew || blogInfo ? (
            <BlogEditor
              kind={kind}
              blogInfo={blogInfo}
              defaultAuthor={defaultAuthor}
              showMissing={showMissing}
              focusField={focusField}
              modalRef={modalRef}
              onDraftsChange={onDraftsChange}
              onClose={onClose}
            />
          ) : (
            <BlogFormSkeleton />
          )}
        </motion.div>
      </motion.div>
    </ClientPortal>
  );
};

export default BlogModal;
