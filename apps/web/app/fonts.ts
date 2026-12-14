import { Baloo_2, Bricolage_Grotesque, Great_Vibes, Yatra_One, Yeseva_One } from "next/font/google";

/** Site headings (Snow Globe design). */
export const display = Bricolage_Grotesque({ weight: ["700", "800"], subsets: ["latin"], variable: "--font-display" });
export const sans = Baloo_2({ weight: ["400", "500", "600", "700", "800"], subsets: ["latin"], variable: "--font-sans" });
/** Hindi season names. */
export const hi = Yatra_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-hi" });
export const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script" });
/** Card headlines keep their own serif, independent of the site theme. */
export const cardDisplay = Yeseva_One({ weight: "400", subsets: ["latin"], variable: "--font-card" });

/** Font family strings for drawing on <canvas>. */
export const canvasFonts = {
  display: cardDisplay.style.fontFamily,
  sans: sans.style.fontFamily,
  script: script.style.fontFamily,
};
