import type { Metadata } from "next";
import { fontVariables } from "@/app/fonts";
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
    <html lang="en" className={fontVariables}>
      <body className="min-h-svh">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
