import { Reveal } from "@/components/motion/Reveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import type { ShopItem, ShopKindWords } from "@/content/types";

/** Description and details side by side, then the chapters, lessons or messages when set. */
export function ItemAbout({ item, words, lead }: { item: ShopItem; words: ShopKindWords; lead: string }) {
  return (
    <section className="paper py-24 md:py-32">
      <Container className="grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
        <div>
          <Reveal>
            <AccentHeading parts={[{ text: `${lead} ` }, { text: words.noun, accent: true }]} className="text-display-md" />
          </Reveal>
          <Reveal className="mt-10 max-w-2xl space-y-5 font-sans text-lg leading-relaxed text-ink/80">
            {item.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Reveal>

          {item.contents && item.contents.length > 0 && (
            <Reveal className="mt-16">
              <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.3em] text-ink/60">{words.contents}</h3>
              <ol className="mt-6 border-t border-ink/15">
                {item.contents.map((entry, index) => (
                  <li key={entry} className="flex items-baseline gap-6 border-b border-ink/15 py-4">
                    <span aria-hidden="true" className="w-10 shrink-0 font-display text-2xl tabular-nums text-ink/35">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-sans text-lg">{entry}</span>
                  </li>
                ))}
              </ol>
            </Reveal>
          )}
        </div>

        <Reveal className="lg:pt-28">
          <dl className="border-t border-ink/15">
            {item.details.map((detail) => (
              <div key={detail.label} className="flex items-baseline justify-between gap-6 border-b border-ink/15 py-4">
                <dt className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-ink/60">{detail.label}</dt>
                <dd className="text-right font-sans text-base font-medium">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}
