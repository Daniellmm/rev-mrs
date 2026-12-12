"use client";

// An error in a root layout: for the site that is Site settings, the menu or the footer (live
// preview spec §3.2). It replaces the layout, so it renders the whole document, fonts and styles.
import { fontVariables } from "@/app/fonts";
import { useFramed } from "@/components/layout/framed";
import { PageError } from "@/components/layout/PageError";
import "./(site)/globals.css";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const framed = useFramed();
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-svh bg-ink">
        <title>Rev. Stella</title>
        <PageError framed={framed} retry={retry} />
      </body>
    </html>
  );
}
