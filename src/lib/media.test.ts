import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { audioMessages } from "@/cms/seed/data/media";
import { SEED_ASSETS_DIR } from "@/cms/seed/seed";
import { youtubeSnapshot } from "@/content/youtube-snapshot";
import { buildLibrary, watchUrl } from "./media";
import { parseFeed } from "./youtube/feed";

const fixture = (name: string) => fs.readFileSync(path.join(__dirname, "youtube", "__fixtures__", name), "utf8");
const messages = parseFeed(fixture("messages.xml"));
const shorts = parseFeed(fixture("shorts.xml"));

describe("buildLibrary", () => {
  const lib = buildLibrary({ messages, shorts }, {}, audioMessages);

  it("lists messages newest first and spotlights the first five", () => {
    expect(lib.messages.map((v) => v.id)).toEqual(["mKO4UDsEkzI", "vT_wwz7_2Tg", "KQDESH4njoc", "BmruScjTb04", "Y1ayAWz8kQU"]);
    expect(lib.spotlight.map((v) => v.id)).toEqual(lib.messages.slice(0, 5).map((v) => v.id));
  });

  it("turns a feed entry into a display-ready message", () => {
    expect(lib.messages[0]).toMatchObject({
      kind: "message",
      title: "What Do You Want in Your Marriage?",
      heading: [{ text: "What Do You Want in Your " }, { text: "marriage?", accent: true }],
      publishedAt: "2026-11-20T17:00:05+00:00",
      views: 454,
      thumbnail: "https://i.ytimg.com/vi/mKO4UDsEkzI/maxresdefault.jpg",
      previewStart: 30,
      frame: { src: "https://i.ytimg.com/vi/mKO4UDsEkzI/maxres2.jpg" },
    });
    expect(lib.messages[0].frame.alt).toBe('A still from "What Do You Want in Your Marriage?"');
    expect(lib.messages[0].summary).toBeUndefined();
  });

  it("uses the portrait cover for Shorts", () => {
    expect(lib.shorts[0]).toMatchObject({ kind: "short", thumbnail: "https://i.ytimg.com/vi/1P86G66RHC0/oar2.jpg" });
    expect(lib.shorts).toHaveLength(15);
  });

  it("passes the audio through", () => {
    expect(lib.audio).toBe(audioMessages);
  });

  it("sorts newest first even when the feed isn't", () => {
    expect(buildLibrary({ messages: [...messages].reverse(), shorts: [] }, {}, []).messages[0].id).toBe("mKO4UDsEkzI");
  });

  it("applies edits for individual videos", () => {
    const edited = buildLibrary(
      { messages, shorts },
      {
        mKO4UDsEkzI: { hidden: true },
        vT_wwz7_2Tg: {
          frame: 3,
          previewStart: 95,
          summary: "A word of release.",
          heading: [{ text: "Ordination of " }, { text: "God's blessings", accent: true }],
        },
        KQDESH4njoc: { frame: { src: "/images/rev/one.jpg", alt: "Rev. Stella preaching" }, title: "Prophesy Over Your Family!" },
        "1P86G66RHC0": { hidden: true },
      },
      [],
    );
    expect(edited.messages.map((v) => v.id)).not.toContain("mKO4UDsEkzI");
    expect(edited.spotlight[0].id).toBe("vT_wwz7_2Tg");
    expect(edited.messages[0]).toMatchObject({
      previewStart: 95,
      summary: "A word of release.",
      frame: { src: "https://i.ytimg.com/vi/vT_wwz7_2Tg/maxres3.jpg" },
      heading: [{ text: "Ordination of " }, { text: "God's blessings", accent: true }],
    });
    expect(edited.messages[1]).toMatchObject({
      title: "Prophesy Over Your Family!",
      heading: [{ text: "Prophesy Over Your " }, { text: "family!", accent: true }],
      frame: { src: "/images/rev/one.jpg", alt: "Rev. Stella preaching" },
    });
    expect(edited.shorts.map((v) => v.id)).not.toContain("1P86G66RHC0");
  });

  it("gives empty lists when both feeds failed", () => {
    expect(buildLibrary({ messages: null, shorts: null }, {}, [])).toEqual({ spotlight: [], messages: [], shorts: [], audio: [] });
  });

  it("makes a one-slide spotlight from a single message", () => {
    expect(buildLibrary({ messages: messages.slice(0, 1), shorts: [] }, {}, []).spotlight).toHaveLength(1);
  });
});

describe("saved YouTube snapshot", () => {
  const snapshot = { messages, shorts };

  it("stands in for a feed that failed", () => {
    const library = buildLibrary({ messages: null, shorts: null }, {}, [], snapshot);
    expect(library.messages).toHaveLength(snapshot.messages.length);
    expect(library.spotlight.length).toBeGreaterThan(0);
    expect(library.shorts).toHaveLength(snapshot.shorts.length);
  });

  it("is ignored when the live feed answered, even with no videos", () => {
    const live = snapshot.messages.slice(0, 1);
    const library = buildLibrary({ messages: live, shorts: [] }, {}, [], snapshot);
    expect(library.messages.map((video) => video.id)).toEqual([live[0].id]);
    expect(library.shorts).toEqual([]);
  });

  it("ships with messages and Shorts in it", () => {
    expect(youtubeSnapshot.messages.length).toBeGreaterThan(0);
    expect(youtubeSnapshot.shorts.length).toBeGreaterThan(0);
  });
});

describe("watchUrl", () => {
  const lib = buildLibrary({ messages, shorts }, {}, []);
  it("links messages to the watch page", () => {
    expect(watchUrl(lib.messages[0])).toBe("https://www.youtube.com/watch?v=mKO4UDsEkzI");
  });
  it("links Shorts to the Shorts page", () => {
    expect(watchUrl(lib.shorts[0])).toBe("https://www.youtube.com/shorts/1P86G66RHC0");
  });
});

describe("placeholder audio", () => {
  it("has five tracks whose files are in the seed's assets", () => {
    expect(audioMessages).toHaveLength(5);
    for (const track of audioMessages) {
      expect(fs.existsSync(path.join(process.cwd(), SEED_ASSETS_DIR, track.src)), track.src).toBe(true);
    }
  });
});
