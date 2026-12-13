import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night/90 backdrop-blur">
      <div className="wrap flex min-h-16 items-center gap-3">
        <Link href="/" className="mr-auto whitespace-nowrap font-display text-xl sm:text-2xl">Seasonal<span className="text-gold">Wishes</span></Link>
        <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-night">Beta</span>
        <nav className="flex items-center gap-1">
          <Link href="/cards" className="hidden min-h-11 items-center rounded-full px-4 font-medium hover:bg-white/10 sm:inline-flex">Cards</Link>
          <Link href="/make" className="hidden min-h-11 items-center rounded-full px-4 font-medium hover:bg-white/10 sm:inline-flex">Personalize</Link>
          <Link href="/cards" className="chip whitespace-nowrap sm:hidden">Browse cards</Link>
        </nav>
      </div>
    </header>
  );
}
