export default function Legal({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="wrap max-w-3xl py-12 [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-2xl [&_li]:mt-1 [&_p]:mt-3 [&_p]:text-muted [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-muted">
      <h1 className="text-4xl">{title}</h1>
      <p className="text-sm">Last updated {updated}. Draft for beta: have it reviewed before launch.</p>
      {children}
    </article>
  );
}
