// The 404 for URLs that match no route. With two root layouts ((site) and (payload)) there is no
// single layout to wrap a not-found page, so this file renders the whole document itself.
import type { Metadata } from "next";
import { fontVariables } from "@/app/fonts";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { SiteShell } from "@/components/layout/SiteShell";
import "./(site)/globals.css";

export const metadata: Metadata = { title: "Page not found · Rev. Stella" };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-svh">
        <SiteShell>
          <NotFoundContent />
        </SiteShell>
      </body>
    </html>
  );
}
