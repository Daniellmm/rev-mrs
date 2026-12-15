"use client";

import { useMemo } from "react";
import { FooterView } from "@/components/views/FooterView";
import { toSiteSettings, toSocialLinks } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

const mapFooter = (siteDoc: P.SiteSetting) => ({ site: toSiteSettings(siteDoc), socials: toSocialLinks(siteDoc) });

/** The footer in the dashboard's Live Preview, following Site settings as they are typed. */
export function FooterLive({ siteDoc }: { siteDoc: P.SiteSetting }) {
  const liveSite = useLiveGlobal("site-settings", siteDoc);
  const content = useLiveContent(["site-settings"], [liveSite], () => mapFooter(liveSite));
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(() => mapFooter(siteDoc), [siteDoc]);

  return (
    <LiveBoundary resetKey={content} fallback={<FooterView {...first} />}>
      <FooterView {...content} />
    </LiveBoundary>
  );
}
