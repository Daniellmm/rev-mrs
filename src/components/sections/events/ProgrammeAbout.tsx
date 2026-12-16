import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { LABEL_HEADING } from "./section-heading";

/** What the programme is, in the editor's paragraphs. Nothing is drawn when they are empty. */
export function ProgrammeAbout({ paragraphs, heading }: { paragraphs: string[]; heading: string }) {
  if (paragraphs.length === 0) return null;
  return (
    <section data-section="programme-about" className="paper py-24 md:py-32">
      <Container className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-16">
        <h2 className={LABEL_HEADING}>{heading}</h2>
        <Reveal className="space-y-6">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className={`font-sans text-ink/80 ${index === 0 ? "text-xl md:text-2xl" : "text-lg"}`}>
              {paragraph}
            </p>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
