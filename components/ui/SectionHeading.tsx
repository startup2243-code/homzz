import type { HTMLAttributes } from "react";
import clsx from "clsx";

type HeadingAlign = "left" | "center";

export interface SectionHeadingProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  align?: HeadingAlign;
}

export function SectionHeading({
  align = "left",
  className,
  subtitle,
  title,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      className={clsx(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
      {...props}
    >
      <h2 className="font-heading text-2xl font-bold text-text-dark sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 text-base leading-7 text-text-dark/70 sm:text-lg">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
