import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { ContactContent, SocialLink } from "@/content/types";

/** The social accounts as large tiles, each with its handle. */
export function ContactFollow({ follow, links }: { follow: ContactContent["follow"]; links: SocialLink[] }) {
  return (
    <section className="bg-ink py-24 text-paper md:py-36">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel>{follow.label}</SectionLabel>
            <SplitReveal by="lines" trigger="scroll" className="mt-6">
              <AccentHeading parts={follow.heading} className="text-display-md" />
            </SplitReveal>
          </div>
          <Reveal>
            <p className="max-w-sm font-sans text-lg text-paper/70">{follow.intro}</p>
          </Reveal>
        </div>

        <Reveal className="mt-14">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {links.map((link) => (
              <li key={link.platform}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full items-center gap-4 rounded-2xl border border-paper/15 px-5 py-5 transition-colors duration-300 hover:border-paper hover:bg-paper hover:text-ink"
                >
                  <SocialIcon platform={link.platform} className="h-5 w-5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-sans text-sm font-semibold">{link.label}</span>
                    <span className="block truncate font-sans text-sm text-paper/60 transition-colors duration-300 group-hover:text-ink/60">
                      {link.handle}
                    </span>
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
