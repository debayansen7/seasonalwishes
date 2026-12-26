import Link from "next/link";
import { SETTINGS } from "@/lib/settings";
import NotifyButton from "./NotifyButton";
import { SeasonSwitch } from "./Season";

export function Logo({ light = false }: { light?: boolean }) {
  // light = on a dark background (footer). Files: public/brand, from brand/logo-final/svg.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/brand/seasonalwishes-logo-horizontal-${light ? "dark" : "light"}.svg`} alt="SeasonalWishes" width={801} height={128}
      className="block h-9 w-auto md:h-11" />
  );
}

export default function Header() {
  return (
    <>
      <div className="toran" aria-hidden><div>{Array.from({ length: 70 }, (_, i) => <i key={i} />)}</div></div>
      <header className="sticky top-0 z-40 bg-bg/90 backdrop-blur">
        <div className="wrap flex h-[66px] items-center gap-3 md:h-[78px]">
          <Link href="/" className="mr-auto" aria-label="SeasonalWishes home"><span className="logo-day"><Logo /></span><span className="logo-night hidden"><Logo light /></span></Link>
          <SeasonSwitch className="hidden md:flex" />
          <nav className="flex items-center gap-1 md:ml-4">
            <Link href="/cards" className="hidden min-h-11 items-center rounded-full px-3 font-bold hover:bg-bg2 lg:inline-flex">Cards</Link>
            {SETTINGS.paidOpen && <Link href="/make" className="hidden min-h-11 items-center rounded-full px-3 font-bold hover:bg-bg2 lg:inline-flex">Personalise</Link>}
            <NotifyButton where="header" />
            <Link href="/cards" className="btn-wa min-h-10 px-5 text-[15px]">Send free</Link>
          </nav>
        </div>
      </header>
    </>
  );
}
