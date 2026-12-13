import Link from "next/link";
import { CurrencySwitch } from "./Currency";
import { SETTINGS } from "@/lib/settings";

const links = [["FAQ", "/faq"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Refunds", "/refunds"], ["Contact", "/contact"]];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-night-2">
      <div className="wrap flex flex-wrap items-center justify-between gap-6 py-10">
        <div>
          <p className="font-display text-xl">Seasonal<span className="text-gold">Wishes</span></p>
          <p className="mt-1 text-sm text-frost">Beta. Payments are in test mode.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {links.map(([l, h]) => <Link key={h} href={h} className="hover:text-gold">{l}</Link>)}
          <a href={SETTINGS.instagram} className="hover:text-gold" rel="noopener">Instagram</a>
        </nav>
        <CurrencySwitch />
      </div>
    </footer>
  );
}
