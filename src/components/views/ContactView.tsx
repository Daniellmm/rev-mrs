import { ContactFollow } from "@/components/sections/contact/ContactFollow";
import { ContactHero } from "@/components/sections/contact/ContactHero";
import { ContactTopics } from "@/components/sections/contact/ContactTopics";
import { ContactVisit } from "@/components/sections/contact/ContactVisit";
import type { ContactContent, SiteSettings, SocialLink } from "@/content/types";

/** The Contact page's sections, drawn from mapped content for visitors and the live preview alike. */
export function ContactView({
  content,
  contact,
  socials,
}: {
  content: ContactContent;
  contact: SiteSettings["contact"];
  socials: SocialLink[];
}) {
  return (
    <>
      <ContactHero content={content} contact={contact} />
      <ContactTopics topics={content.topics} contact={contact} />
      <ContactVisit visit={content.visit} office={contact.office} />
      <ContactFollow follow={content.follow} links={socials} />
    </>
  );
}
