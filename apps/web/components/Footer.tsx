import Link from "next/link";
import { CurrencySwitch } from "./Currency";
import { SETTINGS } from "@/lib/settings";

const links = [["FAQ", "/faq"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Refunds", "/refunds"], ["Contact", "/contact"]];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-black/10 bg-surface">
      <div className="wrap flex flex-wrap items-center justify-between gap-6 py-10">
        <div>
          <p className="font-display text-xl">Seasonal<span className="text-pine">Wishes</span></p>
          <p className="mt-1 text-sm text-muted">Beta. Payments are in test mode.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {links.map(([l, h]) => <Link key={h} href={h} className="hover:text-pine">{l}</Link>)}
          <a href={SETTINGS.instagram} className="hover:text-pine" rel="noopener">Instagram</a>
        </nav>
        <CurrencySwitch />
      </div>
    </footer>
  );
}
