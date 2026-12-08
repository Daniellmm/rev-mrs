import type { Metadata } from "next";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="flex min-h-[90svh] items-center bg-ink pb-20 pt-32 text-paper">
      <Container>
        <SplitReveal by="chars" trigger="load">
          <h1 className="font-display text-display-xl leading-none">404</h1>
        </SplitReveal>
        <AccentHeading
          as="p"
          parts={[{ text: "This page has " }, { text: "wandered", accent: true }]}
          className="mt-6 text-display-md"
        />
        <p className="mt-6 max-w-md font-sans text-lg text-paper/70">
          The page you were looking for isn&apos;t here. Let&apos;s get you back home.
        </p>
        <Button href="/" variant="solid-light" className="mt-10">
          Back to home
        </Button>
      </Container>
    </section>
  );
}
