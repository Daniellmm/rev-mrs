import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type * as P from "@/payload-types";
import { apiLogin, baseUrl, deleteAudio, uploadAudio } from "./helpers";

/**
 * Audio is served by Payload's own file route (spec §3.6). These check the answers the spec
 * chose that route for: listeners can seek, and an unpublished message's file stays private.
 */
const TONE = "src/cms/hooks/__fixtures__/tone.m4a";
const bytes = readFileSync(TONE);
const size = bytes.length;

const fields = (title: string, status: "published" | "draft") => ({
  title,
  heading: `${title} *e2e*`,
  recordedAt: "2026-11-01T09:00:00.000Z",
  recordedAt_tz: "Africa/Lagos",
  cover: "ember",
  _status: status,
});

const rangeRes = (url: string, range: string) => fetch(baseUrl + url, { headers: { Range: range } });
async function range(url: string, value: string): Promise<ArrayBuffer> {
  const res = await rangeRes(url, value);
  expect(res.status).toBe(206);
  return res.arrayBuffer();
}

describe("audio files", () => {
  let token: string;
  let published: P.AudioMessage;
  let draft: P.AudioMessage;

  beforeAll(async () => {
    token = await apiLogin();
    published = await uploadAudio(token, TONE, "Sunday service – part 1.m4a", fields("Sunday service e2e", "published"));
    draft = await uploadAudio(token, TONE, "Draft only e2e.m4a", fields("Draft only e2e", "draft"));
  });

  afterAll(async () => {
    for (const doc of [published, draft]) if (doc) await deleteAudio(token, doc.id);
  });

  it("answers a Range request with 206 and the right bytes", async () => {
    const res = await fetch(baseUrl + published.url, { headers: { Range: "bytes=0-1" } });
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe(`bytes 0-1/${size}`);
    expect(Buffer.from(await res.arrayBuffer())).toEqual(bytes.subarray(0, 2));
  });

  it("answers open-ended and suffix ranges", async () => {
    expect((await range(published.url!, "bytes=1000-")).byteLength).toBe(size - 1000);
    expect(Buffer.from(await range(published.url!, "bytes=-500"))).toEqual(bytes.subarray(size - 500));
  });

  it("answers an unsatisfiable range with 416", async () => {
    expect((await rangeRes(published.url!, `bytes=${size}-`)).status).toBe(416);
  });

  it("serves a file whose name has spaces and a dash", () => {
    // The Range tests above ran on this file's URL.
    expect(published.filename).toMatch(/Sunday/);
    expect(published.url).toMatch(/Sunday%20service/);
  });

  it("does not serve an unpublished message's file to visitors", async () => {
    expect((await fetch(baseUrl + draft.url)).status).not.toBe(200);
    expect((await fetch(baseUrl + draft.url, { headers: { Authorization: `JWT ${token}` } })).status).toBe(200);
  });
});
