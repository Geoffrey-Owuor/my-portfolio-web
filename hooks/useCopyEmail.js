import { useCallback } from "react";
import { Mail } from "lucide-react";
import { EMAIL } from "@/utils/links";
import { copyText } from "@/utils/copyText";
import { useToast } from "@/components/Modules/Toaster";

const openMail = () => {
  window.location.href = `mailto:${EMAIL}`;
};

// Copies my email address rather than opening a mail app, which many visitors
// don't have set up. The toast offers the app too, and it opens directly when
// copying fails.
export const useCopyEmail = () => {
  const toast = useToast();

  return useCallback(async () => {
    try {
      await copyText(EMAIL);
      toast.success(EMAIL, {
        id: "copy-email",
        title: "Email address copied",
        action: { label: "Open mail app", icon: Mail, onClick: openMail },
      });
    } catch {
      openMail();
    }
  }, [toast]);
};
