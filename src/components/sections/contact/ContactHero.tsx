import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import { ChatIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ContactContent, SiteSettings } from "@/content/types";
import { emailHref, telHref, whatsappHref } from "@/lib/links";

type Channel = { key: string; icon: ReactNode; label: string; value: string; action: string; href: string; newTab: boolean };

/** The title, then one card for each way to reach the ministry, in view without scrolling. */
export function ContactHero({ content, contact }: { content: ContactContent; contact: SiteSettings["contact"] }) {
  const { hero, channels } = content;
  const cards: Channel[] = [
    {
      key: "email",
      icon: <MailIcon />,
      label: channels.email.label,
      value: contact.email,
      action: channels.email.action,
      href: emailHref(contact.email, channels.email.subject),
      newTab: false,
    },
    {
      key: "phone",
      icon: <PhoneIcon />,
      label: channels.phone.label,
      value: contact.phone,
      action: channels.phone.action,
      href: telHref(contact.phone),
      newTab: false,
    },
    {
      key: "whatsapp",
      icon: <ChatIcon />,
      label: channels.whatsapp.label,
      value: contact.phone,
      action: channels.whatsapp.action,
      href: whatsappHref(contact.phone, channels.whatsapp.message),
      newTab: true,
    },
  ];

  return (
    <section className="relative overflow-hidden bg-ink pb-20 pt-32 text-paper md:pb-28 md:pt-44">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[85%] bg-[radial-gradient(ellipse_at_85%_0%,rgba(228,22,32,0.22),transparent_60%)]"
      />
      <Container className="relative">
        <Reveal trigger="load">
          <SectionLabel>{hero.label}</SectionLabel>
        </Reveal>
        <SplitReveal by="chars" trigger="load" className="mt-6">
          <AccentHeading as="h1" parts={hero.title} className="text-display-lg [&_em]:text-accent" />
        </SplitReveal>
        <Reveal trigger="load" delay={0.6}>
          <p className="mt-6 max-w-xl font-sans text-lg text-paper/75 md:text-xl">{hero.intro}</p>
        </Reveal>

        <Reveal trigger="load" delay={0.8} className="mt-14 md:mt-20">
          <ul aria-label={channels.label} className="grid gap-4 md:grid-cols-3">
            {cards.map((card) => (
              <li key={card.key}>
                <a
                  href={card.href}
                  {...(card.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full flex-col rounded-2xl border border-paper/15 bg-paper/[0.03] p-6 transition-colors duration-300 hover:border-paper/45 hover:bg-paper/[0.07] md:p-8"
                >
                  <span className="flex items-center justify-between gap-4">
                    <span className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.32em] text-paper/70">
                      {card.label}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-paper/20 text-paper/85 transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-paper">
                      {card.icon}
                    </span>
                  </span>
                  <span className="mt-10 font-sans text-xl font-medium [overflow-wrap:anywhere] md:text-2xl">
                    {card.value}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-2 font-sans text-sm text-paper/60 transition-colors duration-300 group-hover:text-paper">
                    {card.action}
                    <span aria-hidden="true" className="transition-transform duration-300 motion-safe:group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                  {card.newTab && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
