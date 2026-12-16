import { describe, expect, it } from "vitest";
import { contactUi, eventsUi, homeUi, shopUi, siteUi } from "@/content/ui";
import {
  about,
  audio,
  book,
  contact,
  draftOnly,
  edit,
  eventWith,
  eventsPage,
  home,
  homeWith,
  img,
  mediaPage,
  programme,
  series,
  shopItem,
  shopPageWith,
  siteSettings,
  solitude,
  wordForToday,
} from "./__fixtures__/docs";
import { formShaped, recorded } from "./__fixtures__/form";
import { resolveLive } from "./live";
import {
  isVisible,
  mapShowable,
  toAbout,
  toAudioMessage,
  toContact,
  toEventItem,
  toEventProgramme,
  toEventsContent,
  toHome,
  toImage,
  toMediaPage,
  toPageIntro,
  toShopContent,
  toShopItem,
  toSiteSettings,
  toSocialLinks,
  toTeachings,
  toVideoOverrides,
  toWordForToday,
} from "./map";

describe("images", () => {
  it("maps an image with its focus point", () =>
    expect(toImage(img(1, "six.jpg", { focalX: 30, focalY: 70 }), "x")).toEqual({
      src: "/api/images/file/six.jpg",
      alt: "alt six.jpg",
      width: 800,
      height: 1000,
      focal: { x: 30, y: 70 },
    }));
  it("leaves out a focus point the image doesn't have", () => expect(toImage(img(1, "six.jpg"), "x")).not.toHaveProperty("focal"));
  it("names a missing image", () => expect(() => toImage(null, "home.hero.portrait")).toThrow("Missing image at home.hero.portrait"));
  it("treats an unpopulated id as missing", () => expect(() => toImage(4, "about.hero.portrait")).toThrow("Missing image at about.hero.portrait"));
});

describe("visibility", () => {
  it("shows a published document", () => expect(isVisible(solitude, false)).toBe(true));
  it("hides a draft unless previewing", () => {
    expect(isVisible(draftOnly(solitude), false)).toBe(false);
    expect(isVisible(draftOnly(solitude), true)).toBe(true);
  });
  it("hides an id or a missing document, even in preview", () => {
    expect(isVisible(3, true)).toBe(false);
    expect(isVisible(null, true)).toBe(false);
    expect(isVisible(undefined, true)).toBe(false);
  });
});

describe("Home", () => {
  it("builds Home's book cards from shop items", () =>
    expect(toTeachings(homeWith([book(solitude)]), false)[0]).toEqual({
      id: "solitude",
      kind: "book",
      title: "Solitude",
      blurb: "Alone with God, in the quiet place.",
      image: toImage(solitude.mockup, ""),
    }));
  it("drops a book that is deleted or not yet published, but previews it", () => {
    expect(toTeachings(homeWith([book(null)]), false)).toEqual([]);
    expect(toTeachings(homeWith([book(draftOnly(solitude))]), false)).toEqual([]);
    expect(toTeachings(homeWith([book(draftOnly(solitude))]), true)).toHaveLength(1);
  });
  it("gives video series a slug id", () => expect(toTeachings(homeWith([series("Rooted in Grace")]), false)[0].id).toBe("rooted-in-grace"));
  it("keeps the entries' order", () =>
    expect(toTeachings(homeWith([series("Rooted in Grace"), book(solitude)]), false).map((t) => t.kind)).toEqual(["video-series", "book"]));
  it("merges the interface words", () => expect(toHome(home).hero.primaryCta).toEqual(homeUi.primaryCta));
  it("splits the text fields and fills an empty stat suffix", () => {
    const content = toHome(home);
    expect(content.meet.heading).toEqual([{ text: "A voice of " }, { text: "grace", accent: true }]);
    expect(content.meet.paragraphs).toEqual(["One.", "Two."]);
    expect(content.meet.stats[1]).toEqual({ value: 1994, suffix: "", label: "Ordained" });
    expect(content.mission.words).toEqual(["Faith", "Hope"]);
    expect(content.social.collage.map((image) => image.src)).toEqual(["/api/images/file/c1.jpg", "/api/images/file/c2.jpg"]);
  });
});

describe("About", () => {
  it("sorts About's books and milestones oldest first", () => {
    const content = toAbout(about, [shopItem("later", { year: 2025 }), shopItem("earlier", { year: 2010 })], false);
    expect(content.books.items.map((b) => b.year)).toEqual([2010, 2025]);
    expect(content.books.items[0]).toEqual({
      id: "earlier",
      title: "The earlier",
      year: 2010,
      blurb: "About earlier.",
      image: toImage(img(3, "earlier.png"), ""),
    });
    expect(content.journey.milestones.map((m) => m.year)).toEqual([1988, 2016]);
    expect(content.closing.cta).toEqual({ label: "Upcoming events", href: "/events" });
  });
});

describe("Contact", () => {
  it("gives topics a slug id and a link only when both parts are set", () => {
    const items = toContact(contact).topics.items;
    expect(items.map((t) => t.id)).toEqual(["invite-rev-stella", "books-and-bulk-orders", "anything-else"]);
    expect(items[0]).not.toHaveProperty("link");
    expect(items[1].link).toEqual({ label: "Visit the shop", href: "/shop" });
    expect(items[2]).not.toHaveProperty("link");
  });
  it("puts the default subject and message inside the interface words", () => {
    const { channels } = toContact(contact);
    expect(channels.email).toEqual({ ...contactUi.channels.email, subject: "Hello from the website" });
    expect(channels.whatsapp).toEqual({ ...contactUi.channels.whatsapp, message: "Hello." });
  });
});

describe("site settings", () => {
  it("merges the interface words and splits the address", () => {
    const settings = toSiteSettings(siteSettings);
    expect(settings.give).toEqual({ label: siteUi.giveLabel, href: "#" });
    expect(settings.nav).toBe(siteUi.nav);
    expect(settings.contact.office.address).toEqual(["144 Oyo Road", "Ojoo, Ibadan"]);
  });
  it("labels social links", () =>
    expect(toSocialLinks(siteSettings)).toEqual([
      { platform: "youtube", label: "YouTube", handle: "@stellaajetomobi", href: "https://www.youtube.com/@stellaajetomobi" },
      { platform: "x", label: "X", handle: "@stellaajetomobi", href: "https://x.com/stellaajetomobi" },
    ]));
  it("dates Word for Today in the site's time zone", () => expect(toWordForToday(wordForToday).date).toBe("2026-12-08"));
});

describe("events", () => {
  it("links an event to /events when its programme is gone", () => expect(toEventItem(eventWith(null), false).programme).toBeUndefined());
  it("links an event to its programme, but not to an unpublished one", () => {
    expect(toEventItem(eventWith(programme), false)).toMatchObject({ id: "12", programme: "back-to-bethel-retreat", startsAt: "2027-03-13T09:00:00.000Z" });
    expect(toEventItem(eventWith(draftOnly(programme)), false).programme).toBeUndefined();
  });
  it("maps a programme and leaves out an empty short name", () => {
    expect(toEventProgramme(programme)).toMatchObject({ slug: "back-to-bethel-retreat", short: "BBR", heading: [{ text: "Back to " }, { text: "Bethel", accent: true }, { text: " Retreat" }] });
    expect(toEventProgramme({ ...programme, short: null })).not.toHaveProperty("short");
  });
  it("splits the Events page into its menu words and its intro", () => {
    expect(toEventsContent(eventsPage)).toEqual({
      menu: eventsUi.menu,
      programmePage: { comingSoon: "Dates are coming soon.", cta: eventsUi.programmeCta },
      labels: eventsPage.labels,
    });
    expect(toPageIntro(eventsPage)).toMatchObject({ title: [{ text: "Upcoming " }, { text: "gatherings", accent: true }], comingSoon: "The calendar is coming soon." });
  });
});

describe("event details", () => {
  it("gives an event saved before the details no registration and no extras", () => {
    const event = toEventItem(eventWith(programme), false);
    expect(event.registration).toBe("none");
    for (const key of ["endsAt", "venue", "description"]) expect(event).not.toHaveProperty(key);
  });
  it("maps an event's end, venue, description and registration", () =>
    expect(
      toEventItem({ ...eventWith(null), endsAt: "2027-03-15T15:00:00.000Z", venue: "Bethel Hall", description: "Three days.", registration: "open" }, false),
    ).toMatchObject({ endsAt: "2027-03-15T15:00:00.000Z", venue: "Bethel Hall", description: "Three days.", registration: "open" }));
  it("leaves out empty details and treats a missing registration as none", () => {
    const event = toEventItem({ ...eventWith(null), venue: "", description: "", registration: null as never }, false);
    expect(event).not.toHaveProperty("venue");
    expect(event).not.toHaveProperty("description");
    expect(event.registration).toBe("none");
  });
  it("gives a programme saved before the new sections empty ones", () =>
    expect(toEventProgramme({ ...programme, about: null, faqs: null, gallery: null })).toMatchObject({ about: [], faqs: [], gallery: [] }));
  it("maps a programme's About, questions and gallery", () => {
    const mapped = toEventProgramme({
      ...programme,
      about: "One.\n\n  Two.  ",
      faqs: [{ id: "a", question: "Q?", answer: "A." }],
      gallery: [img(20, "g1.jpg")],
    });
    expect(mapped.about).toEqual(["One.", "Two."]);
    expect(mapped.faqs).toEqual([{ question: "Q?", answer: "A." }]);
    expect(mapped.gallery).toHaveLength(1);
    expect(mapped.gallery[0].src).toBe("/api/images/file/g1.jpg");
  });
  it("names a gallery image that can't be shown", () =>
    expect(() => toEventProgramme({ ...programme, gallery: [7] })).toThrow("Missing image at event-programmes/back-to-bethel-retreat.gallery[0]"));
});

describe("event links", () => {
  it("maps a link and what its button says", () =>
    expect(toEventItem({ ...eventWith(null), link: "https://example.org/r", linkKind: "website" }, false).link).toEqual({
      href: "https://example.org/r",
      kind: "website",
    }));
  it("says Register when no button text was chosen", () =>
    expect(toEventItem({ ...eventWith(null), link: "https://example.org/r", linkKind: null }, false).link?.kind).toBe("register"));
  it("leaves out an empty link", () => {
    expect(toEventItem({ ...eventWith(null), link: "" }, false)).not.toHaveProperty("link");
    expect(toEventItem({ ...eventWith(null), link: null }, false)).not.toHaveProperty("link");
  });
  it("maps the Visit website button's words", () => expect(toEventsContent(eventsPage).labels.visitWebsite).toBe("Visit website"));
});

describe("unfinished drafts", () => {
  // "Save draft" skips required fields, so a draft can be missing what the page needs.
  const unfinished = { ...programme, id: 2, slug: "half-done", image: null } as never;
  it("leaves out a document that can't be shown yet while previewing drafts", () => {
    expect(mapShowable([programme, unfinished], toEventProgramme, true).map((p) => p.slug)).toEqual(["back-to-bethel-retreat"]);
  });
  it("still fails outside Draft Mode, where only published documents are read", () => {
    expect(() => mapShowable([programme, unfinished], toEventProgramme, false)).toThrow("Missing image at event-programmes/half-done.image");
  });
});

describe("shop", () => {
  it("falls back when the featured item is gone", () => expect(toShopContent(shopPageWith(null), false).featured.slug).toBe(""));
  it("falls back when the featured item isn't published, but previews it", () => {
    expect(toShopContent(shopPageWith(draftOnly(solitude)), false).featured.slug).toBe("");
    expect(toShopContent(shopPageWith(draftOnly(solitude)), true).featured.slug).toBe("solitude");
  });
  it("merges the shop's interface words and turns an empty notice into none", () => {
    const content = toShopContent(shopPageWith(solitude), false);
    expect(content.kinds).toBe(shopUi.kinds);
    expect(content.sections.books.count).toBe(shopUi.count);
    expect(content.closing.cta).toBe(shopUi.closingCta);
    expect(content.notice).toBe("");
  });
  it("maps a shop item's formats and buying options", () => {
    const item = toShopItem(solitude);
    expect(item.formats).toEqual([
      {
        id: "paperback",
        label: "Paperback",
        price: { ngn: 6000, usd: 11.99 },
        note: "Ships in 3–5 days",
        buy: [
          { kind: "whatsapp", label: "Order on WhatsApp", detail: "Chat with the ministry to order" },
          { kind: "email", label: "Order by email" },
          { kind: "store", label: "Buy on Amazon", href: "#" },
        ],
      },
    ]);
    expect(item.formats[0].buy[1]).not.toHaveProperty("detail");
    expect(item.description).toEqual(["First paragraph.", "Second paragraph."]);
  });
  it("refuses an item with no format, since its buy panel needs one", () =>
    expect(() => toShopItem(shopItem("bare", { formats: [] }))).toThrow("Missing format at shop-items/bare.formats"));
  it("refuses an item with no cover style yet, since its drawn cover needs one", () =>
    expect(() => toShopItem(shopItem("bare", { cover: null as never }))).toThrow("Missing cover at shop-items/bare.cover"));
  it("leaves out the optional parts an item doesn't have", () => {
    const item = toShopItem(shopItem("bare", { meta: "", image: null, contents: null, excerpt: "" }));
    for (const key of ["meta", "image", "contents", "excerpt"]) expect(item).not.toHaveProperty(key);
  });
  it("keeps the optional parts an item has", () => {
    const item = toShopItem(shopItem("full", { kind: "course", meta: "8 weeks · Online", contents: "One\nTwo", excerpt: "Be *still*" }));
    expect(item).toMatchObject({ meta: "8 weeks · Online", contents: ["One", "Two"], excerpt: [{ text: "Be " }, { text: "still", accent: true }] });
  });
});

describe("media", () => {
  it("maps the Media page's headings", () =>
    expect(toMediaPage(mediaPage).subscribe.heading).toEqual([{ text: "Never miss a " }, { text: "message", accent: true }]));
  it("maps video edits", () =>
    expect(toVideoOverrides([edit({ youtubeId: "mKO4UDsEkzI", frame: "still-3", previewStart: 120 }), edit({ youtubeId: "vT_wwz7_2Tg" })], false)).toEqual({
      mKO4UDsEkzI: { frame: 3, previewStart: 120 },
      vT_wwz7_2Tg: {},
    }));
  it("maps a custom frame, a start at zero, the words and hiding", () =>
    expect(
      toVideoOverrides([
        edit({ youtubeId: "abcdefghijk", frame: "custom", customImage: img(1, "frame.jpg"), previewStart: 0, title: "Grace", heading: "*Grace*", summary: "A word.", hidden: true }),
        edit({ youtubeId: "bcdefghijkl", hidden: false }),
      ], false),
    ).toEqual({
      abcdefghijk: { frame: toImage(img(1, "frame.jpg"), ""), previewStart: 0, title: "Grace", heading: [{ text: "Grace", accent: true }], summary: "A word.", hidden: true },
      bcdefghijkl: {},
    }));
  it("maps audio with a stable id", () =>
    expect(toAudioMessage(audio({ id: 7, placeholder: false }))).toMatchObject({ id: "7", src: "/api/audio-messages/file/a.m4a" }));
  it("leaves out placeholder when unticked", () => expect(toAudioMessage(audio({ id: 7, placeholder: false }))).not.toHaveProperty("placeholder"));
  it("keeps placeholder when ticked", () => expect(toAudioMessage(audio({ placeholder: true })).placeholder).toBe(true));
});

/** A fixture document as the live preview rebuilds it from the dashboard's form data. */
const live = <T,>(doc: T): T => resolveLive(formShaped(doc), recorded(doc), doc).doc as T;

describe("map functions with the dashboard's form data", () => {
  it("toAbout accepts the dashboard's form data", () => {
    const books = [shopItem("later", { year: 2025 })];
    const live = resolveLive(formShaped(about), recorded(about), about).doc as typeof about;
    expect(toAbout(live, books, true)).toEqual(toAbout(about, books, true));
  });

  it("toContact accepts the dashboard's form data", () => {
    expect(toContact(live(contact))).toEqual(toContact(contact));
  });

  it("toPageIntro accepts the dashboard's form data", () => {
    expect(toPageIntro(live(eventsPage))).toEqual(toPageIntro(eventsPage));
  });

  it("toShopContent accepts the dashboard's form data", () => {
    const page = shopPageWith(solitude);
    expect(toShopContent(live(page), true)).toEqual(toShopContent(page, true));
  });

  it("toMediaPage accepts the dashboard's form data", () => {
    expect(toMediaPage(live(mediaPage))).toEqual(toMediaPage(mediaPage));
  });

  it("toHome and toTeachings accept the dashboard's form data", () => {
    const page = homeWith([book(solitude), series("Grace")]);
    expect(toHome(live(page))).toEqual(toHome(page));
    expect(toTeachings(live(page), true)).toEqual(toTeachings(page, true));
  });

  it("toWordForToday accepts the dashboard's form data", () => {
    expect(toWordForToday(live(wordForToday))).toEqual(toWordForToday(wordForToday));
  });

  it("toSiteSettings and toSocialLinks accept the dashboard's form data", () => {
    expect(toSiteSettings(live(siteSettings))).toEqual(toSiteSettings(siteSettings));
    expect(toSocialLinks(live(siteSettings))).toEqual(toSocialLinks(siteSettings));
  });
});
