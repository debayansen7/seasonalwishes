import Link from "next/link";
import { SeasonSwitch } from "./Season";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`font-display text-2xl font-extrabold tracking-[-0.035em] whitespace-nowrap md:text-[28px] ${light ? "text-white" : "text-d"}`}>
      Seasonal<span className="text-p">Wishes</span>
      <i className="ml-1 inline-block size-3 rounded-full bg-a align-middle shadow-[0_0_0_3px_var(--s)]" aria-hidden />
    </span>
  );
}

export default function Header() {
  return (
    <>
      <div className="toran" aria-hidden><div>{Array.from({ length: 70 }, (_, i) => <i key={i} />)}</div></div>
      <header className="sticky top-0 z-40 bg-bg/90 backdrop-blur">
        <div className="wrap flex h-[66px] items-center gap-3 md:h-[78px]">
          <Link href="/" className="mr-auto" aria-label="SeasonalWishes home"><Logo /></Link>
          <SeasonSwitch className="hidden md:flex" />
          <nav className="flex items-center gap-1 md:ml-4">
            <Link href="/cards" className="hidden min-h-11 items-center rounded-full px-3 font-bold hover:bg-bg2 lg:inline-flex">Cards</Link>
            <Link href="/make" className="hidden min-h-11 items-center rounded-full px-3 font-bold hover:bg-bg2 lg:inline-flex">Personalise</Link>
            <Link href="/cards" className="btn-wa min-h-10 px-5 text-[15px]">Send free</Link>
          </nav>
        </div>
      </header>
    </>
  );
}
