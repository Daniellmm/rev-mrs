"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useFramed } from "./framed";
import { LivePreviewRefresh } from "./LivePreviewRefresh";
import { PreviewPill } from "./PreviewPill";

/** What a page adds in Draft Mode: refreshing after each dashboard save, and the pill outside it. */
export function DraftModeTools() {
  const router = useRouter();
  const refresh = useCallback(() => router.refresh(), [router]);
  const framed = useFramed();
  return (
    <>
      <LivePreviewRefresh refresh={refresh} />
      <PreviewPill framed={framed} />
    </>
  );
}
