import Link from "next/link";
import type { ReactNode } from "react";

export type Variant = "solid-light" | "solid-dark" | "outline-light" | "outline-dark";

const VARIANTS: Record<Variant, string> = {
  "solid-light": "bg-paper text-ink hover:bg-neutral-300",
  "solid-dark": "bg-ink text-paper hover:bg-neutral-800",
  "outline-light": "border border-paper/60 text-paper hover:bg-paper hover:text-ink",
  "outline-dark": "border border-ink/60 text-ink hover:bg-ink hover:text-paper",
};

/** The pill's classes, for buttons that aren't links (see BuyButton). */
export function pillClasses(variant: Variant): string {
  return `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-sans text-sm font-semibold tracking-wide transition-colors duration-300 ${VARIANTS[variant]}`;
}

/** Pill-shaped link. Internal hrefs use next/link; anything else is a plain anchor. */
export function Button({
  href,
  variant,
  children,
  className = "",
  onClick,
  newTab = false,
}: {
  href: string;
  variant: Variant;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  /** Opens an external link in a new tab, and says so to screen readers. */
  newTab?: boolean;
}) {
  const classes = `${pillClasses(variant)} ${className}`;
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={classes}
      onClick={onClick}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
