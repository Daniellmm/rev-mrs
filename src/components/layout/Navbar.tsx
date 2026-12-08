import Link from "next/link";
import { Suspense } from "react";
import { getSiteSettings } from "@/lib/content";
import { Wordmark } from "@/components/ui/Wordmark";
import { MobileMenu } from "./MobileMenu";
import { NavActiveMarker } from "./NavActiveMarker";
import { NAV_LIQUID, NAV_PILL } from "./nav-styles";

/**
 * Floating glass bar: wordmark on the left, links on the right. A capsule on desktop, a
 * rounded card below `lg` (where the links move into the MobileMenu drawer). It stays in
 * place while scrolling.
 */
export async function Navbar() {
  const site = await getSiteSettings();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-[5%] text-paper">
      <div className="pointer-events-auto flex w-full max-w-[1320px] items-center justify-between gap-6 rounded-2xl border border-paper/25 bg-ink/75 px-4 py-2.5 shadow-[inset_0_0_10px_rgba(255,255,255,0.3)] backdrop-blur-md lg:rounded-full lg:px-8 lg:py-3">
        <Link href="/" aria-label="Rev. Stella, home" className="rounded-md">
          <Wordmark size="nav" wordmark={site.wordmark} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-4 xl:gap-6">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={`${NAV_PILL} inline-flex px-4 py-2 text-[15px]`}>
                  <span aria-hidden="true" className={NAV_LIQUID} />
                  {item.label}
                  <Suspense fallback={null}>
                    <NavActiveMarker href={item.href} />
                  </Suspense>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:hidden">
          <MobileMenu nav={site.nav} wordmark={site.wordmark} />
        </div>
      </div>
    </header>
  );
}
