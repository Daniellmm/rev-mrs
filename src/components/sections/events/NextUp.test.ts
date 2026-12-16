import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EventItem, EventsLabels } from "@/content/types";
import { NextUp } from "./NextUp";

const labels: EventsLabels = { nextUp: "Next up", upcoming: "Upcoming", register: "Register", visitWebsite: "Visit website" };
const event: EventItem = {
  id: "1",
  title: "Arise & Shine Conference",
  startsAt: "2027-03-13T10:00:00+01:00",
  location: "Lagos, Nigeria",
  description: "A day of teaching.",
  image: { src: "/x.jpg", alt: "" },
  link: { href: "https://example.org/register", kind: "register" },
};
const html = renderToStaticMarkup(createElement(NextUp, { event, labels, timeZone: "Africa/Lagos" }));

describe("Next up", () => {
  // The heading is split into lines for its reveal, and the split hides those lines from
  // screen readers: a link inside it would be focusable but unannounced, once per line.
  it("keeps links out of the split heading; the button is the event's link", () => {
    const heading = html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? "";
    expect(heading).toContain("Arise &amp; Shine Conference");
    expect(heading).not.toContain("<a");
    expect(html.match(/href="https:\/\/example\.org\/register"/g)).toHaveLength(1);
  });
});
