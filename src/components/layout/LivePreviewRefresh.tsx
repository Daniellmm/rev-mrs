"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useCallback, useRef, useSyncExternalStore } from "react";

const neverChanges = () => () => {};

/**
 * Calls `refresh` each time the dashboard saves the document being previewed (live preview spec
 * §3.2). Payload's component also calls it once as it mounts; that call is skipped, because the
 * page has just been rendered from the latest draft, and on the error page `refresh` is `retry`,
 * which would otherwise retry, fail and mount again in a loop.
 */
export function LivePreviewRefresh({ refresh }: { refresh: () => void }) {
  const origin = useSyncExternalStore(neverChanges, () => window.location.origin, () => "");
  const mounted = useRef(false);
  const onSave = useCallback(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    refresh();
  }, [refresh]);
  if (!origin) return null;
  return <RefreshRouteOnSave refresh={onSave} serverURL={origin} />;
}
