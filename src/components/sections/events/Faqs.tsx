import { Container } from "@/components/ui/Container";
import type { Faq } from "@/content/types";
import { LABEL_HEADING } from "./section-heading";

/**
 * Questions and answers that open one at a time. Native <details>, so it works without JavaScript
 * and with the keyboard and screen readers. Nothing is drawn when there are none.
 */
export function Faqs({ faqs, heading }: { faqs: Faq[]; heading: string }) {
  if (faqs.length === 0) return null;
  return (
    <section data-section="programme-faqs" className="paper py-24 md:py-32">
      <Container className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-16">
        <h2 className={LABEL_HEADING}>{heading}</h2>
        <div className="divide-y divide-ink/15 border-y border-ink/15">
          {faqs.map((faq) => (
            <details key={faq.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-2xl uppercase leading-tight marker:hidden md:text-3xl [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="font-sans text-3xl font-light leading-none transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
                >
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-6 font-sans text-lg text-ink/75">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
