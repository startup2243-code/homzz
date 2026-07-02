import type { HTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
}

export function Card({
  children,
  className,
  interactive = true,
  ...props
}: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-xl border border-primary/10 bg-white p-5 shadow-sm",
        interactive &&
          "transition duration-200 ease-out hover:-translate-y-1 hover:shadow-xl",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
