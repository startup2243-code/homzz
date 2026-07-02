import type { InputHTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import clsx from "clsx";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  prefixIcon?: ReactNode;
  helperText?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      error,
      helperText,
      id,
      label,
      prefixIcon,
      type = "text",
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const descriptionId =
      error || helperText ? `${inputId}-description` : undefined;

    return (
      <div className="w-full">
        {label ? (
          <label
            htmlFor={inputId}
            className="mb-2 block text-sm font-semibold text-text-dark"
          >
            {label}
          </label>
        ) : null}
        <div className="relative">
          {prefixIcon ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 text-text-dark/50"
            >
              {prefixIcon}
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            type={type}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={descriptionId}
            className={clsx(
              "min-h-11 w-full rounded-lg border bg-white px-4 text-base text-text-dark shadow-sm",
              "placeholder:text-text-dark/40 focus:outline-none focus:ring-2 focus:ring-primary/30",
              "disabled:cursor-not-allowed disabled:bg-cream-light disabled:text-text-dark/50",
              prefixIcon && "pl-10",
              error
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "border-primary/20 focus:border-primary",
              className,
            )}
            {...props}
          />
        </div>
        {error || helperText ? (
          <p
            id={descriptionId}
            className={clsx(
              "mt-2 text-sm",
              error ? "text-red-600" : "text-text-dark/60",
            )}
          >
            {error ?? helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
