import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { feedUrl, fetchFeedText, parseFeed } from "./feed";

const fixture = (name: string) => fs.readFileSync(path.join(__dirname, "__fixtures__", name), "utf8");
const messagesXml = fixture("messages.xml");
const shortsXml = fixture("shorts.xml");

describe("parseFeed", () => {
  it("reads every message in order with id, raw title, date and views", () => {
    const messages = parseFeed(messagesXml);
    expect(messages).toHaveLength(5);
    expect(messages[0]).toEqual({
      id: "mKO4UDsEkzI",
      title: "WHAT DO YOU WANT IN YOUR MARRIAGE? || REV. STELLA AJETOMOBI",
      publishedAt: "2026-11-20T17:00:05+00:00",
      views: 454,
    });
    expect(messages.map((m) => m.id)).toEqual(["mKO4UDsEkzI", "vT_wwz7_2Tg", "KQDESH4njoc", "BmruScjTb04", "Y1ayAWz8kQU"]);
  });

  it("reads all fifteen Shorts", () => {
    const shorts = parseFeed(shortsXml);
    expect(shorts).toHaveLength(15);
    expect(shorts.find((s) => s.id === "Lkvc7dJa2dI")?.views).toBe(2090);
  });

  it("keeps a title that looks like a number as a string", () => {
    const shorts = parseFeed(shortsXml);
    expect(shorts.find((s) => s.id === "YhCjNv3SGYs")?.title).toBe("14 June 2026");
  });

  it("returns an array for a feed with exactly one entry", () => {
    const end = messagesXml.indexOf("</entry>") + "</entry>".length;
    const oneEntryXml = `${messagesXml.slice(0, end)}\n</feed>`;
    expect(parseFeed(oneEntryXml)).toHaveLength(1);
  });

  it("returns an empty array for a feed with no entries", () => {
    expect(parseFeed('<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"></feed>')).toEqual([]);
  });

  it("throws on something that isn't a feed", () => {
    expect(() => parseFeed("<html><body>Error</body></html>")).toThrow("Not a YouTube feed");
  });
});

describe("feedUrl", () => {
  it("points at the long-form uploads playlist for messages", () => {
    expect(feedUrl("messages", "UCIhgk8t2GEJO2vhFm7uYt9g")).toBe(
      "https://www.youtube.com/feeds/videos.xml?playlist_id=UULFIhgk8t2GEJO2vhFm7uYt9g",
    );
  });

  it("points at the Shorts playlist for shorts", () => {
    expect(feedUrl("shorts", "UCIhgk8t2GEJO2vhFm7uYt9g")).toBe(
      "https://www.youtube.com/feeds/videos.xml?playlist_id=UUSHIhgk8t2GEJO2vhFm7uYt9g",
    );
  });
});

describe("fetchFeedText", () => {
  const noWait = async () => {};
  const reply = (status: number, body = "") => new Response(body, { status });

  it("retries a 503 and returns the feed once YouTube answers", async () => {
    let calls = 0;
    const fetchStub = async () => (++calls < 3 ? reply(503) : reply(200, "<feed/>"));
    await expect(fetchFeedText("https://example.test/feed", { fetch: fetchStub, wait: noWait })).resolves.toBe("<feed/>");
    expect(calls).toBe(3);
  });

  it("gives up after three attempts", async () => {
    let calls = 0;
    const fetchStub = async () => (calls++, reply(503));
    await expect(fetchFeedText("https://example.test/feed", { fetch: fetchStub, wait: noWait })).rejects.toThrow("HTTP 503");
    expect(calls).toBe(3);
  });

  it("does not retry a 404, which won't fix itself", async () => {
    let calls = 0;
    const fetchStub = async () => (calls++, reply(404));
    await expect(fetchFeedText("https://example.test/feed", { fetch: fetchStub, wait: noWait })).rejects.toThrow("HTTP 404");
    expect(calls).toBe(1);
  });

  it("retries a network error", async () => {
    let calls = 0;
    const fetchStub = async () => {
      if (++calls === 1) throw new TypeError("fetch failed");
      return reply(200, "<feed/>");
    };
    await expect(fetchFeedText("https://example.test/feed", { fetch: fetchStub, wait: noWait })).resolves.toBe("<feed/>");
    expect(calls).toBe(2);
  });
});
