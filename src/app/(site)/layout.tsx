import type { Metadata } from "next";
import { Suspense } from "react";
import { fontVariables } from "@/app/fonts";
import { markFramedScript } from "@/components/layout/framed-script";
import { PreviewBanner } from "@/components/layout/PreviewBanner";
import { SiteShell } from "@/components/layout/SiteShell";
import { getSiteSettings } from "@/lib/content";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return {
    title: { default: "Rev. Stella", template: "%s · Rev. Stella" },
    description: site.description,
    openGraph: { title: "Rev. Stella", description: site.description, type: "website" },
  };
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script may mark <html> as framed before React hydrates; the DOM keeps it.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: markFramedScript }} />
      </head>
      <body className="min-h-svh">
        <SiteShell>{children}</SiteShell>
        <Suspense fallback={null}>
          <PreviewBanner />
        </Suspense>
      </body>
    </html>
  );
}
