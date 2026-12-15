"use client";

import { useMemo } from "react";
import { ContactView } from "@/components/views/ContactView";
import { toContact, toSiteSettings, toSocialLinks } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

const mapContact = (contactDoc: P.Contact, siteDoc: P.SiteSetting) => ({
  content: toContact(contactDoc),
  contact: toSiteSettings(siteDoc).contact,
  socials: toSocialLinks(siteDoc),
});

/** The Contact page in the dashboard's Live Preview, following the form as it is typed. */
export function ContactLive({ contactDoc, siteDoc }: { contactDoc: P.Contact; siteDoc: P.SiteSetting }) {
  const liveContact = useLiveGlobal("contact", contactDoc);
  const liveSite = useLiveGlobal("site-settings", siteDoc);
  const content = useLiveContent(["contact", "site-settings"], [liveContact, liveSite], () => mapContact(liveContact, liveSite));
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(() => mapContact(contactDoc, siteDoc), [contactDoc, siteDoc]);

  return (
    <LiveBoundary resetKey={content} fallback={<ContactView {...first} />}>
      <ContactView {...content} />
    </LiveBoundary>
  );
}
