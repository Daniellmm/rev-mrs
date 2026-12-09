import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import type { ShopContent, ShopItem } from "@/content/types";
import { ResourceCard } from "./ResourceCard";

/** Courses and teaching series, each group with its own anchor for the hero's jump links. */
export function ResourcesSection({
  courses,
  series,
  content,
}: {
  courses: ShopItem[];
  series: ShopItem[];
  content: ShopContent;
}) {
  const section = content.sections.resources;
  const groups = [
    { id: "courses", title: section.courses, items: courses },
    { id: "series", title: section.series, items: series },
  ].filter((group) => group.items.length > 0);
  if (groups.length === 0) return null;

  return (
    <section className="bg-ink py-24 text-paper md:py-36">
      <Container>
        <SplitReveal by="lines" trigger="scroll">
          <AccentHeading parts={section.heading} className="text-display-md" />
        </SplitReveal>
        {groups.map((group) => (
          <div key={group.id} className="mt-16 md:mt-20">
            <h3
              id={group.id}
              className="scroll-mt-28 border-b border-paper/15 pb-4 font-sans text-sm font-semibold uppercase tracking-[0.3em] text-paper/70"
            >
              {group.title}
            </h3>
            <ul className="mt-8 grid gap-5 md:grid-cols-2 md:gap-6">
              {group.items.map((item, index) => (
                <Reveal as="li" key={item.slug} delay={(index % 2) * 0.08}>
                  <ResourceCard item={item} content={content} titleAs="h4" />
                </Reveal>
              ))}
            </ul>
          </div>
        ))}
      </Container>
    </section>
  );
}
