import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-paper/90 backdrop-blur">
      <div className="wrap flex min-h-16 items-center gap-3">
        <Link href="/" className="mr-auto whitespace-nowrap font-display text-2xl font-bold sm:text-3xl">Seasonal<span className="text-pine">Wishes</span></Link>
        <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-ink">Beta</span>
        <nav className="flex items-center gap-1">
          <Link href="/cards" className="hidden min-h-11 items-center rounded-full px-4 font-medium hover:bg-black/5 sm:inline-flex">Cards</Link>
          <Link href="/make" className="hidden min-h-11 items-center rounded-full px-4 font-medium hover:bg-black/5 sm:inline-flex">Personalize</Link>
          <Link href="/cards" className="chip whitespace-nowrap sm:hidden">Browse cards</Link>
        </nav>
      </div>
    </header>
  );
}
