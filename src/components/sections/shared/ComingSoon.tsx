import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import type { NavItem } from "@/content/types";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

const HOME: NavItem = { label: "Back to home", href: "/" };

/** Stand-in for a page's real content until it's ready. The button goes home unless `cta` says otherwise. */
export function ComingSoon({ text, cta = HOME }: { text: string; cta?: NavItem }) {
  return (
    <section className="paper py-24 md:py-36">
      <Container className="grid gap-10 md:grid-cols-[1fr_1fr] md:items-end">
        <div>
          <SectionLabel>In preparation</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-6">
            <AccentHeading parts={[{ text: "Coming " }, { text: "soon", accent: true }]} className="text-display-lg" />
          </SplitReveal>
        </div>
        <Reveal className="max-w-md md:justify-self-end">
          <p className="font-sans text-lg text-ink/75">{text}</p>
          <Button href={cta.href} variant="outline-dark" className="mt-8">
            {cta.label}
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
