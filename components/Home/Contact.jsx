"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, SendHorizonal } from "lucide-react";
import { useToast } from "../Modules/Toaster";
import SectionBand from "@/components/Layout/SectionBand";
import SectionTitle from "../Wrappers/SectionTitle";
import IconPattern from "../Modules/IconPattern";
import { RevealItem } from "../Modules/ScrollReveal";
import {
  CONTACT_INFO_MAX,
  CONTACT_MESSAGE_MAX,
  validateContact,
} from "@/utils/contactValidation";

const fieldClass = (hasError) =>
  `bg-surface-raised text-text-primary rounded-field border p-4 [--field-bg:var(--color-surface-raised)] transition-colors focus:outline-none ${
    hasError
      ? "border-danger focus:border-danger"
      : "border-border-subtle focus:border-accent"
  }`;

const FieldError = ({ id, message }) =>
  message ? (
    <p id={id} role="alert" className="text-danger mt-2 text-sm">
      {message}
    </p>
  ) : null;

const Contact = () => {
  // Set for form inputs
  // `website` is a honeypot: hidden from people, filled in by bots.
  const [formData, setFormData] = useState({
    contactInfo: "",
    message: "",
    website: "",
  });

  // One message per invalid field, shown under that field.
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const toast = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // A field's error clears as soon as it's being corrected.
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  //Handling form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validateContact(formData);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      // Take the reader to the first field that needs attention.
      document
        .getElementById(found.contactInfo ? "contactInfo" : "message")
        ?.focus();
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/submitfeedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      // A crashed or proxied response may not be JSON; its parse error is not
      // something to show a visitor.
      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        toast.success(result.message || "Message received!", {
          title: "Message sent",
        });
        setFormData({ contactInfo: "", message: "", website: "" }); // Clear form data
        setErrors({});
      } else if (result.errors) {
        setErrors(result.errors);
      } else {
        toast.error(
          result.message || "Something went wrong. Please try again.",
          { title: "Couldn't send your message" },
        );
      }
    } catch (error) {
      // fetch itself failed: the request never reached the server.
      console.error("Error while submitting form data:", error);
      toast.error("Check your connection and try again.", {
        title: "Couldn't send your message",
      });
    } finally {
      setSending(false);
    }
  };

  // Button animation variants
  const buttonVariants = {
    rest: {
      scale: 1,
    },
    hover: {
      scale: 1,
    },
    tap: {
      scale: 0.97,
    },
  };

  // Icon animation on button hover
  const iconVariants = {
    rest: {
      x: 0,
      rotate: 0,
    },
    hover: {
      x: 5,
      rotate: -15,
      transition: {
        duration: 0.3,
        ease: "easeOut",
      },
    },
  };

  return (
    <>
      <section id="contact">
        <div className="container-page pt-section">
          <SectionBand />
          <SectionTitle
            sectionId="contact"
            title="Get in Touch"
            subtitle="Don't be a stranger"
          />
        </div>

        {/* The login page's icon pattern as a panel that fills the section
            from the title's rule down to the footer's, between the rails.
            -mt-8 cancels the title's bottom margin; -mb-8 runs through the
            footer's top padding (its py-8) to its rule. The homepage clips
            rather than hides horizontal overflow, so that overhang doesn't
            make it a scroll container. */}
        <div className="relative isolate -mt-8 -mb-8">
          <IconPattern />
          <div className="container-page py-section">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mx-auto flex w-full max-w-xl flex-col gap-6"
            >
              {/* Honeypot: off-screen and out of the tab order, so only a bot
                fills it in. Not display:none, which some bots skip. */}
              <div
                aria-hidden="true"
                className="absolute -left-[10000px] h-px w-px overflow-hidden"
              >
                <label htmlFor="website">Website</label>
                <input
                  type="text"
                  id="website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>

              {/* Email/Phone Input */}
              <RevealItem className="flex flex-col">
                <label
                  htmlFor="contactInfo"
                  className="text-text-muted mb-2 text-sm font-semibold"
                >
                  Your Email or Mobile
                </label>
                <input
                  type="text"
                  id="contactInfo"
                  name="contactInfo"
                  value={formData.contactInfo}
                  onChange={handleChange}
                  disabled={sending}
                  required
                  maxLength={CONTACT_INFO_MAX}
                  autoComplete="email"
                  aria-invalid={errors.contactInfo ? "true" : undefined}
                  aria-describedby={
                    errors.contactInfo ? "contactInfo-error" : undefined
                  }
                  placeholder="name@example.com or 07xx xxx xxx"
                  className={fieldClass(errors.contactInfo)}
                />
                <FieldError
                  id="contactInfo-error"
                  message={errors.contactInfo}
                />
              </RevealItem>

              {/* Message Textarea */}
              <RevealItem index={1} step={0.08} className="flex flex-col">
                <label
                  htmlFor="message"
                  className="text-text-muted mb-2 text-sm font-semibold"
                >
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  disabled={sending}
                  required
                  maxLength={CONTACT_MESSAGE_MAX}
                  aria-invalid={errors.message ? "true" : undefined}
                  aria-describedby={
                    errors.message ? "message-error" : undefined
                  }
                  placeholder="Hi Jeff, I'd like to talk about..."
                  className={fieldClass(errors.message)}
                />
                <FieldError id="message-error" message={errors.message} />
              </RevealItem>

              {/* Submit Button. The entrance sits on a wrapper: the
                  button's own motion props are its hover and tap states. */}
              <RevealItem index={2} step={0.08} className="sm:self-end">
                <motion.button
                  variants={buttonVariants}
                  initial="rest"
                  whileHover="hover"
                  whileTap="tap"
                  type="submit"
                  disabled={sending}
                  className="bg-text-primary text-surface rounded-field flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-3 text-base font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {sending ? (
                    <>
                      <span>Sending...</span>
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <motion.div variants={iconVariants}>
                        <SendHorizonal className="h-5 w-5" />
                      </motion.div>
                    </>
                  )}
                </motion.button>
              </RevealItem>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
