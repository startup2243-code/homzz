import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { MessageCircle } from "lucide-react";
import clsx from "clsx";

type ButtonVariant = "primary" | "secondary" | "whatsapp";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-[#256B2A] focus-visible:ring-primary",
  secondary:
    "border border-primary bg-white text-primary hover:bg-cream focus-visible:ring-primary",
  whatsapp:
    "bg-primary text-white hover:bg-[#256B2A] focus-visible:ring-primary",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-5 text-base",
  lg: "min-h-12 px-6 text-base sm:text-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      disabled,
      isLoading = false,
      leftIcon,
      rightIcon,
      size = "md",
      type = "button",
      variant = "primary",
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={clsx(
          "inline-flex items-center justify-center gap-2 rounded-lg font-heading font-semibold",
          "transition duration-200 ease-out hover:scale-[1.02] hover:shadow-lg",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60",
          sizeClasses[size],
          variantClasses[variant],
          className,
        )}
        {...props}
      >
        {variant === "whatsapp" ? (
          <MessageCircle aria-hidden="true" className="h-5 w-5 shrink-0" />
        ) : (
          leftIcon
        )}
        <span>{isLoading ? "Loading..." : children}</span>
        {rightIcon}
      </button>
    );
  },
);

Button.displayName = "Button";
