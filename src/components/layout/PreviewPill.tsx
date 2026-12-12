import { previewUi } from "@/content/ui";

/**
 * Tells an editor they are looking at drafts, with a way out (spec §3.4). Exit is a plain form
 * POST: it works before the page's JavaScript loads, and forms are never prefetched. It sits
 * above the docked audio player. Inside the dashboard's Live Preview it stays hidden: Exit there
 * would turn Draft Mode off for the whole browser (live preview spec §2).
 */
export function PreviewPill({ framed }: { framed: boolean | null }) {
  if (framed !== false) return null;
  return (
    <div
      role="status"
      className="fixed bottom-24 left-3 z-[90] flex items-center gap-3 rounded-full border border-paper/15 bg-ink/90 py-1.5 pl-4 pr-1.5 font-sans text-xs font-semibold text-paper shadow-[0_18px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl md:left-6"
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
      {previewUi.label}
      <form method="post" action="/next/exit-preview">
        <button
          type="submit"
          className="rounded-full bg-paper px-4 py-2 text-ink transition-colors hover:bg-accent hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {previewUi.exit}
        </button>
      </form>
    </div>
  );
}
