"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Search, UserCircle } from "lucide-react";
import clsx from "clsx";

const navItems = [
  { label: "Home", href: "/", icon: Home, disabled: false },
  { label: "Browse", href: "/designers", icon: Search, disabled: false },
  { label: "Saved", href: "#saved", icon: Heart, disabled: true },
  { label: "Account", href: "/become-a-designer", icon: UserCircle, disabled: false },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile primary navigation"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-primary/10 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-2xl backdrop-blur lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {navItems.map(({ disabled, href, icon: Icon, label }) => {
          const isActive =
            !disabled &&
            (href === "/" ? pathname === "/" : pathname.startsWith(href));
          const content = (
            <span
              className={clsx(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold transition",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-text-dark/55 hover:bg-cream hover:text-primary",
                disabled && "cursor-not-allowed opacity-45 hover:bg-transparent hover:text-text-dark/55",
              )}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              {label}
            </span>
          );

          if (disabled) {
            return (
              <button
                key={label}
                type="button"
                disabled
                aria-label={`${label} coming soon`}
              >
                {content}
              </button>
            );
          }

          return (
            <Link key={label} href={href} aria-current={isActive ? "page" : undefined}>
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
