import type { Metadata, Viewport } from "next";
import "./globals.css";
import { cardDisplay, display, sans, script } from "./fonts";
import { CurrencyProvider } from "@/components/Currency";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: { default: "SeasonalWishes: free animated Christmas and New Year cards", template: "%s | SeasonalWishes" },
  description: "Send a free animated greeting card in under a minute. Add their name, your message or your face for a small fee.",
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = { themeColor: "#fbfaf6", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${script.variable} ${cardDisplay.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <CurrencyProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
