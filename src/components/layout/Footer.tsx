import { FooterLive } from "@/components/live/FooterLive";
import { FooterView } from "@/components/views/FooterView";
import { getSiteSettings, getSocialLinks } from "@/lib/content";
import { getLiveGlobal } from "@/lib/live-content";

/** Fetches what the footer shows; in Draft Mode it follows Site settings in the dashboard as they are typed. */
export async function Footer() {
  const [site, socials, siteDoc] = await Promise.all([getSiteSettings(), getSocialLinks(), getLiveGlobal("site-settings")]);
  if (siteDoc) return <FooterLive siteDoc={siteDoc} />;
  return <FooterView site={site} socials={socials} />;
}
