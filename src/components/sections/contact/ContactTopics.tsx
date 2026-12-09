import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ChatIcon, MailIcon } from "@/components/ui/icons";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ContactContent, SiteSettings } from "@/content/types";
import { emailHref, whatsappHref } from "@/lib/links";

/** Reasons to get in touch, each with Email and WhatsApp links that open with that reason filled in. */
export function ContactTopics({
  topics,
  contact,
}: {
  topics: ContactContent["topics"];
  contact: SiteSettings["contact"];
}) {
  return (
    <section className="paper py-24 md:py-36">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionLabel>{topics.label}</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-6">
            <AccentHeading parts={topics.heading} className="text-display-md" />
          </SplitReveal>
          <Reveal>
            <p className="mt-6 max-w-md font-sans text-lg text-ink/70">{topics.intro}</p>
          </Reveal>
        </div>

        <ol className="border-b border-ink/15">
          {topics.items.map((topic, index) => (
            <Reveal as="li" key={topic.id} className="border-t border-ink/15 py-8 md:py-10">
              <div className="grid gap-4 md:grid-cols-[3rem_minmax(0,1fr)] md:gap-6">
                <span aria-hidden="true" className="font-display text-lg text-ink/35 md:pt-1.5">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-3xl uppercase leading-none md:text-4xl">{topic.title}</h3>
                  <p className="mt-3 max-w-xl font-sans text-base text-ink/70 md:text-lg">{topic.blurb}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Button href={emailHref(contact.email, topic.subject, topic.message)} variant="solid-dark">
                      <MailIcon />
                      {topics.email}
                      <span className="sr-only">: {topic.title}</span>
                    </Button>
                    <Button href={whatsappHref(contact.phone, topic.message)} variant="outline-dark" newTab>
                      <ChatIcon />
                      {topics.whatsapp}
                      <span className="sr-only">: {topic.title}</span>
                    </Button>
                    {topic.link && (
                      <Link
                        href={topic.link.href}
                        className="inline-flex items-center gap-2 font-sans text-sm font-semibold underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink"
                      >
                        {topic.link.label} <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}
