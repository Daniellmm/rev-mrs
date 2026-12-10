import { readFile } from "node:fs/promises";
import { parseBuffer } from "music-metadata";
import { APIError, type CollectionBeforeChangeHook } from "payload";

/** The length of an audio file in whole seconds. */
export async function durationSeconds(data: Buffer, mimeType: string): Promise<number> {
  const { format } = await parseBuffer(data, { mimeType, size: data.length }, { duration: true });
  if (!format.duration) throw new Error("The file has no readable duration");
  return Math.round(format.duration);
}

/**
 * Sets `duration` from the uploaded file, only when the save carries a new file. A save
 * without one leaves `duration` as given, which the seed relies on.
 */
export const setDurationFromFile: CollectionBeforeChangeHook = async ({ data, req }) => {
  const file = req.file;
  if (!file) return data;
  const buffer = file.data?.length ? file.data : file.tempFilePath ? await readFile(file.tempFilePath) : null;
  if (!buffer) return data;
  try {
    return { ...data, duration: await durationSeconds(buffer, file.mimetype) };
  } catch {
    throw new APIError("The length of this audio file couldn't be read. Try saving it again as MP3 or M4A.", 400);
  }
};
