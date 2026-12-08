import type { ReactNode } from "react";

/** Small spaced capitals. `vertical` rotates it to run up the side of a section. */
export function SectionLabel({
  children,
  vertical = false,
  className = "",
}: {
  children: ReactNode;
  vertical?: boolean;
  className?: string;
}) {
  const base = "font-sans text-[0.7rem] font-medium uppercase tracking-[0.32em] opacity-70";
  if (vertical) {
    return (
      <p className={`${base} whitespace-nowrap [writing-mode:vertical-rl] rotate-180 ${className}`}>{children}</p>
    );
  }
  return <p className={`${base} ${className}`}>{children}</p>;
}
