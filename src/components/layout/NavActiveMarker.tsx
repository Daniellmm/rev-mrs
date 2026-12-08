"use client";

import { usePathname } from "next/navigation";
import { isActivePath } from "@/lib/nav";


/**
 * Leaf that reads the URL. Render it inside <Suspense fallback={null}> so the
 * rest of the navbar stays in the prerendered shell (Cache Components rule).
 */
export function NavActiveMarker({ href }: { href: string }) {
  const pathname = usePathname();
  if (!isActivePath(pathname, href)) return null;
  return (
    <span data-active="">
      <span aria-hidden="true" className="absolute inset-x-0 -bottom-1.5 h-px bg-current" />
      <span className="sr-only"> (current page)</span>
    </span>
  );
}
