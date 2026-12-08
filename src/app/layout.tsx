import type { Metadata } from "next";
import { Anton, Instrument_Serif, Inter, Mrs_Saint_Delafield } from "next/font/google";
import { AudioPlayerProvider } from "@/components/audio/AudioPlayerProvider";
import { DockedPlayer } from "@/components/audio/DockedPlayer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SkipLink } from "@/components/layout/SkipLink";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { getSiteSettings } from "@/lib/content";
import { getAudioMessages } from "@/lib/media";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const signature = Mrs_Saint_Delafield({ weight: "400", subsets: ["latin"], variable: "--font-mrs-saint-delafield" });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return {
    title: { default: "Rev. Stella", template: "%s · Rev. Stella" },
    description: site.description,
    openGraph: { title: "Rev. Stella", description: site.description, type: "website" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const audioMessages = await getAudioMessages();
  return (
    <html
      lang="en"
      className={`${anton.variable} ${instrumentSerif.variable} ${inter.variable} ${signature.variable}`}
    >
      <body className="min-h-svh">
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
      </body>
    </html>
  );
}
