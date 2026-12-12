import { draftMode } from "next/headers";
import { DraftModeTools } from "./DraftModeTools";

/**
 * The Draft Mode extras (spec §3.4; live preview spec §3.2): the "Previewing drafts" pill, and
 * refreshing the page after each save in the dashboard. It renders only in Draft Mode, and the
 * layout wraps it in <Suspense> so reading the cookie leaves every page prerendered for visitors.
 */
export async function PreviewBanner() {
  if (!(await draftMode()).isEnabled) return null;
  return <DraftModeTools />;
}
