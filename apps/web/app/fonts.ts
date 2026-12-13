import { Caveat, DM_Sans, Great_Vibes, Yeseva_One } from "next/font/google";

/** Site headings: hand-lettered (Paper and ink theme). */
export const display = Caveat({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-display" });
export const sans = DM_Sans({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-sans" });
export const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script" });
/** Card headlines keep their own serif, independent of the site theme. */
export const cardDisplay = Yeseva_One({ weight: "400", subsets: ["latin"], variable: "--font-card" });

/** Font family strings for drawing on <canvas>. */
export const canvasFonts = {
  display: cardDisplay.style.fontFamily,
  sans: sans.style.fontFamily,
  script: script.style.fontFamily,
};
