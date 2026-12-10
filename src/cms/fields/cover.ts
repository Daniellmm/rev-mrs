import type { SelectField } from "payload";
import type { CoverStyle } from "@/content/types";

const COVERS: Record<CoverStyle, string> = {
  ember: "Ember",
  paper: "Paper",
  graphite: "Graphite",
  flare: "Flare",
  linen: "Linen",
};

/** One of the five typographic cover designs the site draws for shop items and audio. */
export function coverField(description: string): SelectField {
  return {
    name: "cover",
    type: "select",
    label: "Cover style",
    required: true,
    options: Object.entries(COVERS).map(([value, label]) => ({ label, value })),
    admin: { description },
  };
}
