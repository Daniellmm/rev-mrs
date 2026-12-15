import Link from "next/link";
import type { SiteSettings, SocialLink } from "@/content/types";
import { directionsHref, telHref } from "@/lib/links";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { Wordmark } from "@/components/ui/Wordmark";

/** The site's footer, drawn from mapped Site settings for visitors and the live preview alike. */
export function FooterView({ site, socials }: { site: SiteSettings; socials: SocialLink[] }) {
  const linkClass = "font-sans text-sm text-paper/70 transition-colors hover:text-paper";

  return (
    <footer className="overflow-hidden border-t border-paper/10 bg-ink pt-20 text-paper">
      <Container>
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-md">
            <p className="font-sans text-base text-paper/80">{site.footerLine}</p>
            <blockquote className="mt-8">
              <p className="font-accent text-2xl italic leading-snug md:text-3xl">“{site.scripture.text}”</p>
              <footer className="mt-4">
                <SectionLabel>{site.scripture.reference} (KJV)</SectionLabel>
              </footer>
            </blockquote>
          </div>

          <nav aria-label="Footer">
            <SectionLabel>Quick links</SectionLabel>
            <ul className="mt-5 space-y-3">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <SectionLabel>Get in touch</SectionLabel>
            <ul className="mt-5 space-y-3">
              <li>
                <a href={telHref(site.contact.phone)} className={linkClass}>
                  {site.contact.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.contact.email}`} className={linkClass}>
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={directionsHref(site.contact.office.mapQuery, site.contact.office.placeId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClass} block`}
                >
                  <address className="not-italic">
                    {[site.contact.office.name, ...site.contact.office.address].map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <span className="sr-only"> (directions in Google Maps, opens in a new tab)</span>
                </a>
              </li>
            </ul>
            <a
              href={site.give.href}
              className="mt-8 inline-flex rounded-full bg-accent px-7 py-2.5 font-sans text-sm font-semibold text-paper transition-colors duration-300 hover:bg-accent/85"
            >
              {site.give.label}
            </a>
          </div>

          <div>
            <SectionLabel>Follow</SectionLabel>
            <ul className="mt-5 space-y-3">
              {socials.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} inline-flex items-center gap-3`}
                  >
                    <SocialIcon platform={social.platform} className="h-4 w-4" />
                    {social.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-paper/10 pt-6 font-sans text-sm text-paper/60 md:flex-row md:items-center md:justify-between">
          <p>
            Have a question?{" "}
            <Link href="/contact" className="text-paper underline underline-offset-4">
              Get in touch
            </Link>
          </p>
          <p>
            © 2026 Rev. Stella. All rights reserved.
            {/* For the office staff, so kept quiet. No prefetch: visitors shouldn't download the dashboard. */}
            <span aria-hidden="true" className="mx-2 text-paper/30">
              ·
            </span>
            <Link href="/admin" prefetch={false} className="text-paper/40 transition-colors hover:text-paper/70">
              Staff login
            </Link>
          </p>
        </div>
      </Container>

      <div aria-hidden="true" className="mt-10 select-none px-2 text-center md:px-6">
        <Reveal y={120}>
          <Wordmark size="giant" as="p" wordmark={site.wordmark} />
        </Reveal>
      </div>
    </footer>
  );
}
