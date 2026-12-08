import Link from "next/link";
import { Suspense } from "react";
import { getSiteSettings } from "@/lib/content";
import { Wordmark } from "@/components/ui/Wordmark";
import { MobileMenu } from "./MobileMenu";
import { NavActiveMarker } from "./NavActiveMarker";
import { NavbarShell } from "./NavbarShell";

export async function Navbar() {
  const site = await getSiteSettings();

  return (
    <NavbarShell>
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-5 md:h-[72px] md:px-10">
        <Link href="/" aria-label="Rev. Stella, home">
          <Wordmark size="nav" wordmark={site.wordmark} />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 lg:gap-10">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="relative font-sans text-xs font-semibold uppercase tracking-[0.25em] opacity-70 transition-opacity hover:opacity-100 has-data-active:opacity-100"
                >
                  {item.label}
                  <Suspense fallback={null}>
                    <NavActiveMarker href={item.href} />
                  </Suspense>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-5">
          <a
            href={site.give.href}
            className="hidden rounded-full bg-paper px-5 py-2 font-sans text-sm font-semibold text-ink transition-colors hover:bg-neutral-300 md:inline-flex"
          >
            {site.give.label}
          </a>
          <div className="md:hidden">
            <MobileMenu nav={site.nav} give={site.give} />
          </div>
        </div>
      </div>
    </NavbarShell>
  );
}
