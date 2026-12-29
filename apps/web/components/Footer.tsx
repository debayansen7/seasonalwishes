import Link from "next/link";
import { Logo } from "./Header";
import { SocialIcons } from "./Social";

const links = [["New Year wishes", "/wishes/new-year-wishes-2027"], ["Christmas wishes", "/wishes/christmas-wishes"], ["Rate the cards", "/rate"], ["FAQ", "/faq"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Refunds", "/refunds"], ["Shipping", "/shipping"], ["Contact", "/contact"]];

export default function Footer() {
  return (
    <footer className="mt-16 bg-d text-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
        <div>
          <Logo light />
          <p className="mt-1.5 opacity-75">Har tyohaar, ek card. Made in India.</p>
          <div className="mt-4"><SocialIcons /></div>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 font-semibold opacity-85">
          {links.map(([l, h]) => <Link key={h} href={h} className="hover:text-a">{l}</Link>)}
        </nav>
      </div>
      <p className="wrap border-t border-white/15 py-4 text-center text-sm opacity-75">© 2026, Built with 💗 by <a href="https://www.debayansen.com" className="font-semibold underline hover:text-a" target="_blank" rel="noopener">Debayan Sen</a> · Kolkata</p>
    </footer>
  );
}
