import type { HTMLAttributes } from "react";
import { Check, Star } from "lucide-react";
import clsx from "clsx";

type BadgeVariant = "verified" | "rating";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  label?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  verified: "bg-primary text-white",
  rating: "bg-cream text-text-dark",
};

export function Badge({
  className,
  label,
  variant = "verified",
  ...props
}: BadgeProps) {
  const text = label ?? (variant === "verified" ? "Verified" : "Rating");

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold leading-none",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {variant === "verified" ? (
        <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Star
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 fill-accent text-accent"
        />
      )}
      {text}
    </span>
  );
}
