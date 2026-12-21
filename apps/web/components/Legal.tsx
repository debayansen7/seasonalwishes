import { SETTINGS } from "@/lib/settings";

export default function Legal({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="wrap max-w-3xl py-12 [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-2xl [&_li]:mt-1 [&_p]:mt-3 [&_p]:text-muted [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-muted">
      <h1 className="text-4xl">{title}</h1>
      <p className="text-sm">Last updated {updated}.</p>
      {children}
      <p className="mt-10 border-t pt-4 text-sm">
        {SETTINGS.siteName} is operated by {SETTINGS.operator.name}, {SETTINGS.operator.address}. Email{" "}
        <a className="text-pine underline" href={`mailto:${SETTINGS.contactEmail}`}>{SETTINGS.contactEmail}</a>, phone{" "}
        <a className="text-pine underline" href={`tel:${SETTINGS.operator.phoneTel}`}>{SETTINGS.operator.phone}</a>.
      </p>
    </article>
  );
}
