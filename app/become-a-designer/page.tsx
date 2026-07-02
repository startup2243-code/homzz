"use client";

import type { ChangeEvent, DragEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Eye,
  ImagePlus,
  Mail,
  MapPin,
  Phone,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { uploadPortfolioImage } from "@/lib/cloudinary";
import { budgetRanges, locations, serviceOptions } from "@/lib/dummy-data";
import { createDesigner } from "@/lib/firestore";
import type { CreateDesignerInput, Designer, PortfolioImage } from "@/lib/types";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

interface PortfolioFile {
  id: string;
  category: string;
  error?: string;
  file: File;
  previewUrl: string;
  progress: number;
  status: "uploading" | "uploaded" | "error";
  url?: string;
}

interface OnboardingState {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  studioName: string;
  location: string;
  yearsExperience: string;
  services: string[];
  priceRange: string;
  portfolio: PortfolioFile[];
}

type FormErrors = Partial<Record<keyof OnboardingState, string>>;

const initialState: OnboardingState = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  studioName: "",
  location: "",
  yearsExperience: "",
  services: [],
  priceRange: "",
  portfolio: [],
};

const steps = [
  "Join",
  "Account",
  "Business",
  "Portfolio",
  "Preview",
  "Review",
];

export default function BecomeDesignerPage() {
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<OnboardingState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewDesigner, setPreviewDesigner] = useState<Designer | null>(null);
  const portfolioRef = useRef<PortfolioFile[]>([]);

  useEffect(() => {
    portfolioRef.current = form.portfolio;
  }, [form.portfolio]);

  useEffect(() => {
    return () => {
      portfolioRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const progressPercent = useMemo(() => ((step - 1) / 5) * 100, [step]);

  function updateField<Key extends keyof OnboardingState>(
    key: Key,
    value: OnboardingState[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validateStep(nextStep: Step) {
    const nextErrors: FormErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[6-9]\d{9}$/;

    if (nextStep === 2) {
      if (!form.fullName.trim()) {
        nextErrors.fullName = "Please enter your full name.";
      }
      if (!form.email.trim()) {
        nextErrors.email = "Please enter your email address.";
      } else if (!emailPattern.test(form.email.trim())) {
        nextErrors.email = "Enter a valid email address.";
      }
      if (!form.phone.trim()) {
        nextErrors.phone = "Please enter your phone number.";
      } else if (!phonePattern.test(form.phone.trim())) {
        nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
      }
      if (!form.password) {
        nextErrors.password = "Please create a password.";
      } else if (form.password.length < 8) {
        nextErrors.password = "Password must be at least 8 characters.";
      }
    }

    if (nextStep === 3) {
      if (!form.studioName.trim()) {
        nextErrors.studioName = "Please enter your studio or company name.";
      }
      if (!form.location) {
        nextErrors.location = "Please select your city.";
      }
      if (!form.yearsExperience.trim()) {
        nextErrors.yearsExperience = "Please enter years of experience.";
      } else if (Number(form.yearsExperience) < 0) {
        nextErrors.yearsExperience = "Experience cannot be negative.";
      }
      if (form.services.length === 0) {
        nextErrors.services = "Select at least one service.";
      }
      if (!form.priceRange) {
        nextErrors.priceRange = "Please select your starting price range.";
      }
    }

    if (nextStep === 4 && form.portfolio.length === 0) {
      nextErrors.portfolio = "Upload at least one portfolio photo.";
    } else if (
      nextStep === 4 &&
      form.portfolio.some((file) => file.status === "uploading")
    ) {
      nextErrors.portfolio = "Please wait for all portfolio uploads to finish.";
    } else if (
      nextStep === 4 &&
      form.portfolio.every((file) => file.status !== "uploaded" || !file.url)
    ) {
      nextErrors.portfolio = "Upload at least one portfolio photo successfully.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function goNext() {
    if (!validateStep(step)) {
      return;
    }

    if (step === 5) {
      await publishProfile();
      return;
    }

    setStep((current) => Math.min(current + 1, 6) as Step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function publishProfile() {
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const portfolioImages: PortfolioImage[] = form.portfolio
        .filter((item) => item.status === "uploaded" && item.url)
        .map((item) => ({
          url: item.url?.trim() ?? "",
          category: item.category.trim() || "Other",
        }));

      const services = form.services
        .map((service) => service.trim())
        .filter(Boolean);
      const yearsExperience = Number.parseInt(form.yearsExperience, 10);
      const designerInput: CreateDesignerInput = {
        name: form.studioName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        bio: `${form.studioName.trim()} is a ${services.join(", ").toLowerCase()} studio based in ${form.location.trim()}, available for verified homeowner enquiries through Homzz.`,
        yearsExperience,
        priceRange: form.priceRange.trim(),
        services,
        style: "Contemporary",
        portfolioImages,
      };
      const designerDebugPayload = {
        ...designerInput,
        status: "pending",
        rating: 0,
        reviewCount: 0,
        createdAt: "serverTimestamp()",
      };
      const missingFields = Object.entries(designerInput)
        .filter(([, value]) => {
          if (Array.isArray(value)) {
            return value.length === 0;
          }

          return value === "" || value === undefined || value === null;
        })
        .map(([key]) => key);
      const hasInvalidPortfolioImage = portfolioImages.some(
        (image) => !image.url || !image.category,
      );

      console.log("Homzz designer create payload before Firestore write", {
        payload: designerDebugPayload,
        missingFields,
        hasInvalidPortfolioImage,
      });

      if (
        missingFields.length > 0 ||
        Number.isNaN(yearsExperience) ||
        !Number.isInteger(yearsExperience) ||
        yearsExperience < 0 ||
        hasInvalidPortfolioImage
      ) {
        throw new Error(
          `Some required fields are missing or invalid: ${
            missingFields.length > 0 ? missingFields.join(", ") : "portfolioImages"
          }.`,
        );
      }

      const designerId = await createDesigner(designerInput);
      const localPendingPreview: Designer = {
        id: designerId,
        ...designerInput,
        status: "pending",
        rating: 0,
        reviewCount: 0,
        createdAt: new Date(),
      };
      console.log("Designer create succeeded:", {
        designerId,
        localPendingPreview,
      });

      setPreviewDesigner(localPendingPreview);
      setStep(6);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error(
        "Publish error:",
        error,
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined,
        error instanceof Error ? error.message : undefined,
      );
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not publish your profile. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function goBack() {
    setStep((current) => Math.max(current - 1, 1) as Step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleService(service: string) {
    const isSelected = form.services.includes(service);
    updateField(
      "services",
      isSelected
        ? form.services.filter((item) => item !== service)
        : [...form.services, service],
    );
  }

  function updatePortfolioFile(id: string, updates: Partial<PortfolioFile>) {
    setForm((current) => ({
      ...current,
      portfolio: current.portfolio.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      ),
    }));
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList) {
      return;
    }

    const nextFiles = Array.from(fileList)
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        category: "Other",
        file,
        previewUrl: URL.createObjectURL(file),
        progress: 0,
        status: "uploading" as const,
      }));

    if (nextFiles.length === 0) {
      return;
    }

    updateField("portfolio", [...form.portfolio, ...nextFiles]);

    nextFiles.forEach(async (item) => {
      try {
        const result = await uploadPortfolioImage(item.file, item.category, (progress) => {
          updatePortfolioFile(item.id, { progress });
        });

        updatePortfolioFile(item.id, {
          category: result.category,
          progress: 100,
          status: "uploaded",
          url: result.url,
        });
      } catch (error) {
        updatePortfolioFile(item.id, {
          error:
            error instanceof Error
              ? error.message
              : "Could not upload this image.",
          status: "error",
        });
      }
    });
  }

  function removePortfolioFile(id: string) {
    const removedFile = form.portfolio.find((item) => item.id === id);
    if (removedFile) {
      URL.revokeObjectURL(removedFile.previewUrl);
    }

    updateField(
      "portfolio",
      form.portfolio.filter((item) => item.id !== id),
    );
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  }

  return (
    <main className="min-h-screen bg-cream px-4 py-8 pb-24 text-text-dark sm:px-6 lg:px-8 lg:pb-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-dark/65 transition hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to Homzz
        </Link>

        <div className="mt-6">
          <Stepper currentStep={step} progressPercent={progressPercent} />
        </div>

        <Card interactive={false} className="mt-8 overflow-hidden p-0">
          {step === 1 ? (
            <JoinStep onStart={() => setStep(2)} />
          ) : (
            <div className="p-5 sm:p-8">
              {step === 2 ? (
                <AccountStep form={form} errors={errors} updateField={updateField} />
              ) : null}
              {step === 3 ? (
                <BusinessStep
                  form={form}
                  errors={errors}
                  toggleService={toggleService}
                  updateField={updateField}
                />
              ) : null}
              {step === 4 ? (
                <PortfolioStep
                  files={form.portfolio}
                  error={errors.portfolio}
                  isDragging={isDragging}
                  onDragChange={setIsDragging}
                  onDrop={handleDrop}
                  onFilesSelected={(event) => addFiles(event.target.files)}
                  onRemove={removePortfolioFile}
                  onCategoryChange={(id, category) =>
                    updatePortfolioFile(id, { category })
                  }
                />
              ) : null}
              {step === 5 ? (
                <PreviewStep form={form} onEdit={() => setStep(3)} />
              ) : null}
              {step === 6 ? (
                <StatusStep
                  form={form}
                  previewDesigner={previewDesigner}
                  onViewPreview={() => {
                    document
                      .getElementById("pending-profile-preview")
                      ?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                />
              ) : null}

              {submitError ? (
                <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                  {submitError}
                </p>
              ) : null}

              {step < 6 ? (
                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={goBack}
                    disabled={step === 2}
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={goNext}
                    disabled={isSubmitting}
                    isLoading={isSubmitting}
                  >
                    {step === 5 ? "Publish Profile" : "Save & Continue"}
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}

interface StepperProps {
  currentStep: Step;
  progressPercent: number;
}

function Stepper({ currentStep, progressPercent }: StepperProps) {
  return (
    <div aria-label="Onboarding progress">
      <div className="flex items-center justify-between gap-2">
        {steps.map((label, index) => {
          const stepNumber = (index + 1) as Step;
          const isComplete = currentStep > stepNumber;
          const isActive = currentStep === stepNumber;

          return (
            <div key={label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
                  isComplete || isActive
                    ? "bg-primary text-white"
                    : "bg-white text-text-dark/45"
                }`}
                aria-current={isActive ? "step" : undefined}
              >
                {isComplete ? <Check aria-hidden="true" className="h-4 w-4" /> : stepNumber}
              </div>
              <span className="hidden max-w-full truncate text-xs font-semibold text-text-dark/60 sm:block">
                {label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}

function JoinStep({ onStart }: { onStart: () => void }) {
  return (
    <section className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
      <div>
        <p className="text-sm font-bold uppercase text-primary">
          Join Homzz for Designers
        </p>
        <h1 className="mt-3 font-heading text-4xl font-bold leading-tight text-text-dark sm:text-5xl">
          Grow your business and connect with thousands of homeowners
        </h1>
        <p className="mt-5 max-w-2xl leading-7 text-text-dark/70">
          Create a verified Homzz profile, showcase your portfolio, and get
          discovered by homeowners looking for trusted interior designers.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="button" size="lg" onClick={onStart}>
            Sign Up as Designer
          </Button>
          <Link
            href="#login"
            className="text-sm font-semibold text-text-dark/60 transition hover:text-primary"
          >
            Already have an account? Login
          </Link>
        </div>
      </div>
      <div className="rounded-2xl bg-gradient-to-br from-primary/80 via-secondary/60 to-accent/75 p-6 text-white shadow-2xl shadow-primary/20">
        <div className="rounded-xl bg-white/15 p-5 backdrop-blur">
          <p className="font-heading text-3xl font-bold">500+</p>
          <p className="mt-2 text-white/85">homeowners searching every month</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-white/15 p-4">
            <p className="font-heading text-2xl font-bold">24h</p>
            <p className="text-sm text-white/85">manual verification</p>
          </div>
          <div className="rounded-xl bg-white/15 p-4">
            <p className="font-heading text-2xl font-bold">Free</p>
            <p className="text-sm text-white/85">to create profile</p>
          </div>
        </div>
      </div>
    </section>
  );
}

interface StepProps {
  errors: FormErrors;
  form: OnboardingState;
  updateField: <Key extends keyof OnboardingState>(
    key: Key,
    value: OnboardingState[Key],
  ) => void;
}

function AccountStep({ errors, form, updateField }: StepProps) {
  return (
    <section>
      <StepHeader
        title="Create Account"
        subtitle="Set up your designer login details."
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          value={form.fullName}
          error={errors.fullName}
          prefixIcon={<User aria-hidden="true" className="h-4 w-4" />}
          onChange={(event) => updateField("fullName", event.target.value)}
          required
        />
        <Input
          label="Email Address"
          type="email"
          value={form.email}
          error={errors.email}
          prefixIcon={<Mail aria-hidden="true" className="h-4 w-4" />}
          onChange={(event) => updateField("email", event.target.value)}
          required
        />
        <Input
          label="Phone Number"
          value={form.phone}
          error={errors.phone}
          inputMode="numeric"
          maxLength={10}
          prefixIcon={<Phone aria-hidden="true" className="h-4 w-4" />}
          onChange={(event) =>
            updateField("phone", event.target.value.replace(/\D/g, ""))
          }
          required
        />
        <Input
          label="Password"
          type="password"
          value={form.password}
          error={errors.password}
          onChange={(event) => updateField("password", event.target.value)}
          required
        />
      </div>
    </section>
  );
}

interface BusinessStepProps extends StepProps {
  toggleService: (service: string) => void;
}

function BusinessStep({
  errors,
  form,
  toggleService,
  updateField,
}: BusinessStepProps) {
  return (
    <section>
      <StepHeader
        title="Business Details"
        subtitle="Tell homeowners what you offer and where you work."
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Input
          label="Studio/Company Name"
          value={form.studioName}
          error={errors.studioName}
          prefixIcon={<BriefcaseBusiness aria-hidden="true" className="h-4 w-4" />}
          onChange={(event) => updateField("studioName", event.target.value)}
          required
        />
        <SelectField
          label="Location (City)"
          value={form.location}
          error={errors.location}
          options={locations}
          placeholder="Select city"
          onChange={(value) => updateField("location", value)}
        />
        <Input
          label="Years of Experience"
          type="number"
          min={0}
          value={form.yearsExperience}
          error={errors.yearsExperience}
          onChange={(event) => updateField("yearsExperience", event.target.value)}
          required
        />
        <SelectField
          label="Starting Price Range"
          value={form.priceRange}
          error={errors.priceRange}
          options={budgetRanges}
          placeholder="Select starting price"
          onChange={(value) => updateField("priceRange", value)}
        />
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-text-dark">Services Offered</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {serviceOptions.map((service) => {
            const isSelected = form.services.includes(service);
            return (
              <button
                key={service}
                type="button"
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? "border-primary bg-primary text-white"
                    : "border-primary/15 bg-white text-text-dark/65 hover:text-primary"
                }`}
                onClick={() => toggleService(service)}
              >
                {service}
              </button>
            );
          })}
        </div>
        {errors.services ? (
          <p className="mt-2 text-sm text-red-600">{errors.services}</p>
        ) : null}
      </div>
    </section>
  );
}

interface PortfolioStepProps {
  error?: string;
  files: PortfolioFile[];
  isDragging: boolean;
  onCategoryChange: (id: string, category: string) => void;
  onDragChange: (isDragging: boolean) => void;
  onDrop: (event: DragEvent<HTMLLabelElement>) => void;
  onFilesSelected: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
}

function PortfolioStep({
  error,
  files,
  isDragging,
  onCategoryChange,
  onDragChange,
  onDrop,
  onFilesSelected,
  onRemove,
}: PortfolioStepProps) {
  return (
    <section>
      <StepHeader
        title="Portfolio Upload"
        subtitle="Add photos that best represent your interiors work."
      />
      <label
        className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-primary/25 bg-cream-light hover:border-primary"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          onDragChange(true);
        }}
        onDragLeave={() => onDragChange(false)}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={onFilesSelected}
        />
        <Upload aria-hidden="true" className="h-10 w-10 text-primary" />
        <span className="mt-4 font-heading text-xl font-bold">
          Drag and drop photos here
        </span>
        <span className="mt-2 text-sm text-text-dark/60">
          or click to upload JPG, PNG, or WebP files
        </span>
      </label>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}

      {files.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((item) => (
            <div key={item.id} className="relative overflow-hidden rounded-xl bg-white">
              <div
                className="aspect-[4/3] w-full bg-cover bg-center"
                role="img"
                aria-label={item.file.name}
                style={{ backgroundImage: `url(${item.previewUrl})` }}
              />
              <button
                type="button"
                aria-label={`Remove ${item.file.name}`}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-text-dark shadow-lg transition hover:text-red-600"
                onClick={() => onRemove(item.id)}
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </button>
              <div className="grid gap-3 p-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase text-text-dark/50">
                    Category
                  </span>
                  <select
                    value={item.category}
                    className="h-10 w-full rounded-lg border border-primary/15 bg-white px-3 text-sm font-semibold outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    onChange={(event) =>
                      onCategoryChange(item.id, event.target.value)
                    }
                  >
                    {["Living Room", "Bedroom", "Kitchen", "Office", "Other"].map(
                      (category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <div>
                  <div className="h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className={`h-full rounded-full ${
                        item.status === "error" ? "bg-red-500" : "bg-primary"
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-text-dark/60">
                    {item.status === "uploaded"
                      ? "Uploaded to Cloudinary"
                      : item.status === "error"
                        ? item.error ?? "Upload failed"
                        : `Uploading ${item.progress}%`}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

interface PreviewStepProps {
  form: OnboardingState;
  onEdit: () => void;
}

function PreviewStep({ form, onEdit }: PreviewStepProps) {
  return (
    <section>
      <StepHeader
        title="Profile Preview"
        subtitle="Review how your designer card will appear to homeowners."
      />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-start">
        <Card className="p-4">
          {form.portfolio[0] ? (
            <div
              className="aspect-[4/3] w-full rounded-xl bg-cover bg-center"
              role="img"
              aria-label={`${form.studioName || form.fullName} portfolio preview`}
              style={{ backgroundImage: `url(${form.portfolio[0].previewUrl})` }}
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-gradient-to-br from-primary/70 via-secondary/50 to-accent/70">
              <ImagePlus aria-hidden="true" className="h-12 w-12 text-white" />
            </div>
          )}
          <div className="mt-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-bold">
                {form.studioName || form.fullName || "Your Studio Name"}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-text-dark/60">
                <MapPin aria-hidden="true" className="h-4 w-4" />
                {form.location || "Your City"}
              </p>
            </div>
            <Badge variant="verified" label="Pending Review" />
          </div>
          <div className="mt-4 rounded-lg bg-cream-light px-4 py-3">
            <p className="text-xs font-semibold uppercase text-text-dark/50">
              Starting budget
            </p>
            <p className="mt-1 font-heading text-lg font-bold text-primary">
              {form.priceRange || "Select price range"}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {form.services.map((service) => (
              <span
                key={service}
                className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-text-dark/65"
              >
                {service}
              </span>
            ))}
          </div>
        </Card>

        <div className="rounded-2xl bg-cream-light p-5">
          <h3 className="font-heading text-xl font-bold">Before publishing</h3>
          <p className="mt-3 leading-7 text-text-dark/70">
            Your profile will be submitted to Homzz for manual verification
            before it appears publicly. Make sure your contact details,
            portfolio photos, services, and starting price are accurate.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-5 w-full"
            leftIcon={<Eye aria-hidden="true" className="h-4 w-4" />}
            onClick={onEdit}
          >
            Edit Profile
          </Button>
        </div>
      </div>
    </section>
  );
}

interface StatusStepProps {
  form: OnboardingState;
  onViewPreview: () => void;
  previewDesigner: Designer | null;
}

function StatusStep({
  form,
  onViewPreview,
  previewDesigner,
}: StatusStepProps) {
  return (
    <section className="py-8 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white">
        <CheckCircle2 aria-hidden="true" className="h-9 w-9" />
      </div>
      <h1 className="mt-6 font-heading text-3xl font-bold text-text-dark sm:text-4xl">
        Profile Submitted for Review
      </h1>
      <p className="mx-auto mt-4 max-w-2xl leading-7 text-text-dark/70">
        Your profile is under review. Our team will verify your details and
        publish it within 24 hours.
      </p>
      <Card interactive={false} className="mx-auto mt-8 max-w-md p-4 text-left">
        <p className="text-sm font-bold text-primary">Pending profile</p>
        <h2 className="mt-2 font-heading text-xl font-bold">
          {form.studioName || form.fullName}
        </h2>
        <p className="mt-1 text-sm text-text-dark/60">
          {form.location} · {form.yearsExperience}+ years · {form.priceRange}
        </p>
      </Card>

      {previewDesigner ? (
        <Card
          id="pending-profile-preview"
          interactive={false}
          className="mx-auto mt-6 max-w-md p-4 text-left"
        >
          <div
            className="aspect-[4/3] rounded-xl bg-gradient-to-br from-primary/70 via-secondary/50 to-accent/70 bg-cover bg-center"
            style={
              previewDesigner.portfolioImages[0]?.url
                ? {
                    backgroundImage: `linear-gradient(rgba(33,33,33,0.08), rgba(33,33,33,0.08)), url(${previewDesigner.portfolioImages[0].url})`,
                  }
                : undefined
            }
            role="img"
            aria-label={`${previewDesigner.name} pending profile preview`}
          />
          <div className="mt-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-bold">
                {previewDesigner.name}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-text-dark/60">
                <MapPin aria-hidden="true" className="h-4 w-4" />
                {previewDesigner.location}
              </p>
            </div>
            <Badge variant="verified" label="Preview - Pending Approval" />
          </div>
          <p className="mt-4 text-sm leading-6 text-text-dark/65">
            {previewDesigner.bio}
          </p>
        </Card>
      ) : null}

      <Button
        type="button"
        className="mt-8"
        variant="secondary"
        onClick={onViewPreview}
        disabled={!previewDesigner}
      >
        View Your Profile (Preview)
      </Button>
    </section>
  );
}

interface StepHeaderProps {
  subtitle: string;
  title: string;
}

function StepHeader({ subtitle, title }: StepHeaderProps) {
  return (
    <div>
      <p className="text-sm font-bold uppercase text-primary">Designer signup</p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-text-dark">
        {title}
      </h1>
      <p className="mt-2 text-text-dark/65">{subtitle}</p>
    </div>
  );
}

interface SelectFieldProps {
  error?: string;
  label: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  value: string;
}

function SelectField({
  error,
  label,
  onChange,
  options,
  placeholder,
  value,
}: SelectFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-text-dark">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`min-h-11 w-full rounded-lg border bg-white px-4 text-base text-text-dark shadow-sm outline-none transition focus:ring-2 focus:ring-primary/30 ${
          error ? "border-red-500" : "border-primary/20 focus:border-primary"
        }`}
        required
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </label>
  );
}
