import type { Metadata } from "next";
import { ContactLive } from "@/components/live/ContactLive";
import { ContactView } from "@/components/views/ContactView";
import { getContactContent, getSiteSettings, getSocialLinks } from "@/lib/content";
import { getLiveGlobal } from "@/lib/live-content";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const [content, site, socials, contactDoc, siteDoc] = await Promise.all([
    getContactContent(),
    getSiteSettings(),
    getSocialLinks(),
    getLiveGlobal("contact"),
    getLiveGlobal("site-settings"),
  ]);
  // In Draft Mode the page follows the dashboard's form; visitors get the same view, drawn here.
  if (contactDoc && siteDoc) return <ContactLive contactDoc={contactDoc} siteDoc={siteDoc} />;
  return <ContactView content={content} contact={site.contact} socials={socials} />;
}
