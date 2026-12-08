"use client";

import { usePathname } from "next/navigation";
import { isActivePath } from "@/lib/nav";

/**
 * Leaf that reads the URL. Render it inside <Suspense fallback={null}> so the
 * rest of the navbar stays in the prerendered shell (Cache Components rule).
 * On the current page it fills the link's pill red and tells screen readers.
 */
export function NavActiveMarker({ href }: { href: string }) {
  const pathname = usePathname();
  if (!isActivePath(pathname, href)) return null;
  return (
    <span data-active="">
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-accent" />
      <span className="sr-only"> (current page)</span>
    </span>
  );
}
