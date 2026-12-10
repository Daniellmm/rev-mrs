import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { durationSeconds, setDurationFromFile } from "./audio-duration";

/** A copy of public/audio/placeholders/walking-in-divine-purpose.m4a: 73.85 s. */
const fixture = path.join(import.meta.dirname, "__fixtures__", "tone.m4a");

describe("audio duration", () => {
  it("reads the length of a file, rounded to whole seconds", async () =>
    expect(await durationSeconds(readFileSync(fixture), "audio/mp4")).toBe(74));

  it("sets the duration when a new file is uploaded", async () => {
    const file = { data: readFileSync(fixture), mimetype: "audio/mp4", name: "tone.m4a", size: 1 };
    const data = await setDurationFromFile({ data: { duration: 5 }, req: { file } } as never);
    expect(data).toMatchObject({ duration: 74 });
  });

  it("leaves the duration alone when no file comes with the save", async () => {
    const data = await setDurationFromFile({ data: { duration: 5 }, req: {} } as never);
    expect(data).toMatchObject({ duration: 5 });
  });
});
