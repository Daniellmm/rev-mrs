import type { CoverStyle } from "@/content/types";

/**
 * The five typographic cover palettes: background and text colour (`box`) and the accent words'
 * colour (`accent`). Shared by the Media audio covers and the Shop covers.
 */
export const COVER_STYLES: Record<CoverStyle, { box: string; accent: string }> = {
  ember: {
    box: "bg-[radial-gradient(circle_at_75%_15%,#e41620_0%,#6d0b10_30%,#140405_70%)] text-paper",
    accent: "text-paper",
  },
  paper: { box: "bg-paper text-ink", accent: "text-accent" },
  graphite: {
    box: "bg-[linear-gradient(160deg,#2a2a2a,#0a0a0a)] text-paper ring-1 ring-inset ring-paper/10",
    accent: "text-accent",
  },
  flare: {
    box: "bg-[radial-gradient(circle_at_20%_90%,#e41620_0%,#3b0609_35%,#0a0a0a_70%)] text-paper",
    accent: "text-paper",
  },
  linen: { box: "bg-[linear-gradient(200deg,#f2efe9,#d9d4cb)] text-ink", accent: "text-accent" },
};
