import type { ReactNode } from "react";
import { AudioPlayerProvider } from "@/components/audio/AudioPlayerProvider";
import { DockedPlayer } from "@/components/audio/DockedPlayer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SkipLink } from "@/components/layout/SkipLink";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { getAudioMessages } from "@/lib/media";

/**
 * Everything inside `<body>` that every public page shares: smooth scrolling, the audio player,
 * the skip link, navbar, main landmark, footer and docked player. Used by the `(site)` layout and
 * by the global 404, which has no layout of its own.
 */
export async function SiteShell({ children }: { children: ReactNode }) {
  const audioMessages = await getAudioMessages();
  return (
    <SmoothScroll>
      <AudioPlayerProvider tracks={audioMessages}>
        <SkipLink />
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <DockedPlayer />
      </AudioPlayerProvider>
    </SmoothScroll>
  );
}
