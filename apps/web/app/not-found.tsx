import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center p-6 text-center">
      <div>
        <h1 className="text-4xl">This card has melted</h1>
        <p className="mt-3 text-frost">The page you&apos;re looking for isn&apos;t here.</p>
        <Link href="/cards" className="btn-primary mt-8">Browse free cards</Link>
      </div>
    </main>
  );
}
