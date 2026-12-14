import Link from "next/link";
import { CurrencySwitch } from "./Currency";
import { Logo } from "./Header";
import { SETTINGS } from "@/lib/settings";

const links = [["FAQ", "/faq"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Refunds", "/refunds"], ["Contact", "/contact"]];

export default function Footer() {
  return (
    <footer className="mt-16 bg-d text-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
        <div>
          <Logo light />
          <p className="mt-1.5 opacity-75">Har tyohaar, ek card. Made in India. Beta: payments are in test mode.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 font-semibold opacity-85">
          {links.map(([l, h]) => <Link key={h} href={h} className="hover:text-a">{l}</Link>)}
          <a href={SETTINGS.instagram} className="hover:text-a" rel="noopener">Instagram</a>
        </nav>
        <div className="rounded-full bg-white"><CurrencySwitch /></div>
      </div>
    </footer>
  );
}
