import type { Metadata, Viewport } from "next";
import "./globals.css";
import { cardDisplay, display, hi, sans, script } from "./fonts";
import { CurrencyProvider } from "@/components/Currency";
import { SeasonProvider } from "@/components/Season";
import { ToastProvider } from "@/components/Toast";
import { seasonBootScript, seasonForDate, seasonVars } from "@/lib/seasons";

export const metadata: Metadata = {
  title: { default: "SeasonalWishes: free animated cards for every festival", template: "%s | SeasonalWishes" },
  description: "Send a free animated greeting card in under a minute. Add their name, your message or your face for a small fee.",
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const initial = seasonForDate();
  return (
    <html lang="en" data-season={initial} style={Object.fromEntries(seasonVars(initial).split(";").map((kv) => kv.split(":")))}
      className={`${display.variable} ${sans.variable} ${hi.variable} ${script.variable} ${cardDisplay.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: seasonBootScript() }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SeasonProvider initial={initial}>
          <CurrencyProvider>
            <ToastProvider>{children}</ToastProvider>
          </CurrencyProvider>
        </SeasonProvider>
      </body>
    </html>
  );
}
