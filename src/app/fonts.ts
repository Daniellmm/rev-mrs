import { Anton, Instrument_Serif, Inter, Mrs_Saint_Delafield } from "next/font/google";

export const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
export const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
});
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
export const signature = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-mrs-saint-delafield",
});

/** The four font CSS variables, for the `<html>` element of every root layout. */
export const fontVariables = `${anton.variable} ${instrumentSerif.variable} ${inter.variable} ${signature.variable}`;
