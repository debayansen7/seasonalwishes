import { DM_Sans, Great_Vibes, Yeseva_One } from "next/font/google";

export const display = Yeseva_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
export const sans = DM_Sans({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-sans" });
export const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script" });

/** Font family strings for drawing on <canvas>. */
export const canvasFonts = {
  display: display.style.fontFamily,
  sans: sans.style.fontFamily,
  script: script.style.fontFamily,
};
