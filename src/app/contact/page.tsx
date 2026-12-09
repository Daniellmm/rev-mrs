import type { Metadata } from "next";
import { ContactFollow } from "@/components/sections/contact/ContactFollow";
import { ContactHero } from "@/components/sections/contact/ContactHero";
import { ContactTopics } from "@/components/sections/contact/ContactTopics";
import { ContactVisit } from "@/components/sections/contact/ContactVisit";
import { getContactContent, getSiteSettings, getSocialLinks } from "@/lib/content";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const [content, site, socials] = await Promise.all([getContactContent(), getSiteSettings(), getSocialLinks()]);
  return (
    <>
      <ContactHero content={content} contact={site.contact} />
      <ContactTopics topics={content.topics} contact={site.contact} />
      <ContactVisit visit={content.visit} office={site.contact.office} />
      <ContactFollow follow={content.follow} links={socials} />
    </>
  );
}
