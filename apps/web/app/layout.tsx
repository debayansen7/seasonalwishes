import type { Metadata, Viewport } from "next";
import "./globals.css";
import { cardDisplay, display, hi, sans, script } from "./fonts";
import Script from "next/script";
import { PricingProvider } from "@/components/Currency";
import { SeasonProvider } from "@/components/Season";
import { ToastProvider } from "@/components/Toast";
import { seasonBootScript, seasonForDate, seasonVars } from "@/lib/seasons";

export const metadata: Metadata = {
  title: { default: "SeasonalWishes: free animated cards for every festival", template: "%s | SeasonalWishes" },
  description: "Free interactive greeting cards that open like a gift. Send free on WhatsApp, or add their name and your photo from ₹99.",
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: { siteName: "SeasonalWishes", images: [{ url: "/og-image-1200x630.png", width: 1200, height: 630 }] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#141a4d" };

const GA = process.env.NEXT_PUBLIC_GA_ID;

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
          <PricingProvider>
            <ToastProvider>{children}</ToastProvider>
          </PricingProvider>
        </SeasonProvider>
        {GA && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(GA)});`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
