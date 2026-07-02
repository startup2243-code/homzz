"use client";

import type { FormEvent, KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { MapPin, MessageCircle, Phone, User, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createCallbackRequest } from "@/lib/firestore";

interface ContactFormValues {
  name: string;
  phone: string;
  city: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export interface ContactModalProps {
  designerId?: string | null;
  designerName: string;
  designerPhone: string;
  isOpen: boolean;
  onClose: () => void;
}

const initialFormValues: ContactFormValues = {
  name: "",
  phone: "",
  city: "",
};

export function ContactModal({
  designerId = null,
  designerName,
  designerPhone,
  isOpen,
  onClose,
}: ContactModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [formValues, setFormValues] =
    useState<ContactFormValues>(initialFormValues);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const normalizedPhone = designerPhone.replace(/\D/g, "");
  const whatsappMessage = encodeURIComponent(
    `Hi ${designerName}, I found your profile on Homzz and would like to discuss my home interior project.`,
  );
  const whatsappUrl = `https://wa.me/${normalizedPhone}?text=${whatsappMessage}`;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setErrors({});
      setSubmitError("");
      setIsSubmitting(false);
      setIsSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  function validateForm(values: ContactFormValues) {
    const nextErrors: ContactFormErrors = {};
    const phonePattern = /^[6-9]\d{9}$/;

    if (!values.name.trim()) {
      nextErrors.name = "Please enter your name.";
    }

    if (!values.phone.trim()) {
      nextErrors.phone = "Please enter your phone number.";
    } else if (!phonePattern.test(values.phone.trim())) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (!values.city.trim()) {
      nextErrors.city = "Please enter your city.";
    }

    return nextErrors;
  }

  function handleFieldChange(field: keyof ContactFormValues, value: string) {
    setFormValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateForm(formValues);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      await createCallbackRequest({
        designerId,
        name: formValues.name.trim(),
        phone: formValues.phone.trim(),
        city: formValues.city.trim(),
      });
      setIsSuccess(true);
      setFormValues(initialFormValues);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not submit your callback request. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || !modalRef.current) {
      return;
    }

    const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!firstElement || !lastElement) {
      return;
    }

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] bg-text-dark/55 sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className="flex h-full w-full flex-col bg-white shadow-2xl sm:mx-auto sm:h-auto sm:max-h-[90vh] sm:max-w-xl sm:overflow-hidden sm:rounded-2xl"
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-start justify-between gap-4 border-b border-primary/10 px-5 py-4">
          <div>
            <p className="text-sm font-bold uppercase text-primary">
              Contact designer
            </p>
            <h2
              id="contact-modal-title"
              className="font-heading text-2xl font-bold text-text-dark"
            >
              {designerName}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close contact modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cream text-text-dark transition hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            onClick={onClose}
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="whatsapp"
              onClick={() => window.open(whatsappUrl, "_blank", "noopener,noreferrer")}
            >
              Chat on WhatsApp
            </Button>
            <Button
              type="button"
              variant="secondary"
              leftIcon={<Phone aria-hidden="true" className="h-4 w-4" />}
              onClick={() => window.open(`tel:${designerPhone}`, "_self")}
            >
              Call Now
            </Button>
          </div>

          <div className="mt-6 rounded-xl bg-cream-light p-4">
            {isSuccess ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white">
                  <MessageCircle aria-hidden="true" className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold text-text-dark">
                  Thanks! The designer will call you back soon.
                </h3>
                <p className="mt-2 text-sm text-text-dark/65">
                  Your callback request has been submitted.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 className="font-heading text-xl font-bold text-text-dark">
                  Request Callback
                </h3>
                <div className="mt-4 grid gap-4">
                  <Input
                    label="Your Name"
                    value={formValues.name}
                    error={errors.name}
                    prefixIcon={<User aria-hidden="true" className="h-4 w-4" />}
                    onChange={(event) =>
                      handleFieldChange("name", event.target.value)
                    }
                    required
                  />
                  <Input
                    label="Phone Number"
                    value={formValues.phone}
                    error={errors.phone}
                    inputMode="numeric"
                    maxLength={10}
                    prefixIcon={<Phone aria-hidden="true" className="h-4 w-4" />}
                    onChange={(event) =>
                      handleFieldChange(
                        "phone",
                        event.target.value.replace(/\D/g, ""),
                      )
                    }
                    required
                  />
                  <Input
                    label="City"
                    value={formValues.city}
                    error={errors.city}
                    prefixIcon={<MapPin aria-hidden="true" className="h-4 w-4" />}
                    onChange={(event) =>
                      handleFieldChange("city", event.target.value)
                    }
                    required
                  />
                </div>

                {submitError ? (
                  <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                    {submitError}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  className="mt-5 w-full"
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                >
                  Request Callback
                </Button>
                <p className="mt-3 text-center text-xs text-text-dark/60">
                  We respect your privacy. Your details are safe with us.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
