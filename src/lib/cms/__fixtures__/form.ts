/** Turning fixture documents into what the dashboard's Live Preview sends. */
import { recordPopulated, type Populated } from "../live";

/** The page's document as the dashboard sends it: every populated object below the root becomes its id. */
export function formShaped(doc: unknown, root = true): unknown {
  if (Array.isArray(doc)) return doc.map((v) => formShaped(v, false));
  if (doc && typeof doc === "object") {
    const o = doc as Record<string, unknown>;
    if (!root && "id" in o && (typeof o.id === "number" || typeof o.id === "string")) return o.id;
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, formShaped(v, false)]));
  }
  return doc;
}

/** Every populated object in `doc`, as the live store records them. */
export function recorded(doc: unknown): Populated {
  const p: Populated = new Map();
  recordPopulated(doc, p);
  return p;
}
