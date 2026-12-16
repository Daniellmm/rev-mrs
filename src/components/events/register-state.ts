import type { Registration } from "@/content/types";

/** What a date shows for registration. Anything unknown shows nothing rather than a broken button. */
export function registerState(registration: Registration): "hidden" | "soon" | "open" {
  if (registration === "open" || registration === "soon") return registration;
  return "hidden";
}
