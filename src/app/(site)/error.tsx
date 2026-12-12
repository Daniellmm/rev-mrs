"use client";

import { useFramed } from "@/components/layout/framed";
import { PageError } from "@/components/layout/PageError";

/** A page that fails to build, inside the site's layout (live preview spec §3.2). */
export default function PageErrorBoundary({ retry }: { error: unknown; retry: () => void }) {
  const framed = useFramed();
  return <PageError framed={framed} retry={retry} />;
}
