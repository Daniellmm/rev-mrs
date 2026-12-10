import { APIError, type CollectionBeforeDeleteHook, type Field, type Payload } from "payload";

type Id = number | string;

const IMAGES = "images";

function idOf(value: unknown): Id | undefined {
  if (typeof value === "number" || typeof value === "string") return value;
  if (value && typeof value === "object" && "id" in value) return idOf((value as { id: unknown }).id);
  return undefined;
}

/** The image ids in one upload field's value: a single image, `hasMany`, or a polymorphic link. */
function uploadIds(relationTo: string | string[], value: unknown): Id[] {
  const items = Array.isArray(value) ? value : [value];
  if (Array.isArray(relationTo)) {
    if (!relationTo.includes(IMAGES)) return [];
    return items.flatMap((item) => {
      const link = item as { relationTo?: string; value?: unknown } | null;
      const id = link?.relationTo === IMAGES ? idOf(link.value) : undefined;
      return id === undefined ? [] : [id];
    });
  }
  if (relationTo !== IMAGES) return [];
  return items.flatMap((item) => {
    const id = idOf(item);
    return id === undefined ? [] : [id];
  });
}

/** Walks a field config together with a document, collecting every linked image id. */
export function imageIdsIn(fields: Field[], data: unknown): Id[] {
  if (!data || typeof data !== "object") return [];
  const record = data as Record<string, unknown>;
  return fields.flatMap((field): Id[] => {
    switch (field.type) {
      case "upload":
        return uploadIds(field.relationTo, record[field.name]);
      case "array": {
        const rows = record[field.name];
        return Array.isArray(rows) ? rows.flatMap((row) => imageIdsIn(field.fields, row)) : [];
      }
      case "group":
        return imageIdsIn(field.fields, "name" in field && field.name ? record[field.name] : record);
      case "blocks": {
        const rows = record[field.name];
        if (!Array.isArray(rows)) return [];
        return rows.flatMap((row) => {
          const block = (field.blocks ?? []).find((candidate) => candidate.slug === (row as { blockType?: string })?.blockType);
          return block ? imageIdsIn(block.fields, row) : [];
        });
      }
      case "tabs":
        return field.tabs.flatMap((tab) => imageIdsIn(tab.fields, "name" in tab && tab.name ? record[tab.name] : record));
      case "row":
      case "collapsible":
        return imageIdsIn(field.fields, record);
      default:
        return [];
    }
  });
}

/** Whether a field config can link to an image at all. */
function linksImages(fields: Field[]): boolean {
  return fields.some((field) => {
    switch (field.type) {
      case "upload":
        return Array.isArray(field.relationTo) ? field.relationTo.includes(IMAGES) : field.relationTo === IMAGES;
      case "array":
      case "group":
      case "row":
      case "collapsible":
        return linksImages(field.fields);
      case "blocks":
        return (field.blocks ?? []).some((block) => linksImages(block.fields));
      case "tabs":
        return field.tabs.some((tab) => linksImages(tab.fields));
      default:
        return false;
    }
  });
}

const textOf = (label: unknown, fallback: string) => (typeof label === "string" ? label : fallback);

/**
 * Where an image is used, as labels for the editor: "Home", "Shop items: Solitude". Reads
 * both the published version and the latest draft of everything that can link an image.
 */
export async function findImageUsage(payload: Payload, id: Id): Promise<string[]> {
  const target = String(id);
  const uses = (fields: Field[], doc: unknown) => imageIdsIn(fields, doc).some((found) => String(found) === target);
  const usage: string[] = [];

  for (const global of payload.config.globals) {
    if (!linksImages(global.fields)) continue;
    const versions = await Promise.all(
      [false, true].map((draft) => payload.findGlobal({ slug: global.slug, depth: 0, draft })),
    );
    if (versions.some((doc) => uses(global.fields, doc))) usage.push(textOf(global.label, global.slug));
  }

  for (const collection of payload.config.collections) {
    if (collection.slug === IMAGES || !linksImages(collection.fields)) continue;
    const label = textOf(collection.labels?.plural, collection.slug);
    const titleField = collection.admin?.useAsTitle ?? "id";
    const found = new Set<string>();
    for (const draft of [false, true]) {
      const { docs } = await payload.find({ collection: collection.slug, depth: 0, pagination: false, draft });
      // Documents of any collection, read as plain records.
      for (const doc of docs as unknown as Array<Record<string, unknown>>) {
        if (uses(collection.fields, doc)) found.add(`${label}: ${String(doc[titleField] ?? doc.id)}`);
      }
    }
    usage.push(...found);
  }

  return usage;
}

/** `context.skipImageUsageCheck` is set only by the seed's reset, which rewrites every page afterwards. */
export const preventDeletingUsedImage: CollectionBeforeDeleteHook = async ({ id, req, context }) => {
  if (context?.skipImageUsageCheck) return;
  const usage = await findImageUsage(req.payload, id);
  if (usage.length > 0) {
    throw new APIError(`This image is used on: ${usage.join(", ")}. Replace it there first.`, 400);
  }
};
