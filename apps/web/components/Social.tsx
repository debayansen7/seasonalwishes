"use client";
import { usePathname } from "next/navigation";
import { SETTINGS } from "@/lib/settings";
import { track } from "@/lib/track";

const P = { WhatsApp: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z",
  Instagram: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 3.8c2.7 0 3 0 4 .1 2.7.1 4 1.4 4.1 4.1v8c-.1 2.7-1.4 4-4.1 4.1H8c-2.7-.1-4-1.4-4.1-4.1V8C4 5.3 5.3 4 8 3.9h4Zm0-1.8H7.9C4.3 2.2 2.2 4.2 2 7.9v8.2c.2 3.6 2.2 5.7 5.9 5.9h8.2c3.6-.2 5.7-2.2 5.9-5.9V7.9c-.2-3.6-2.2-5.7-5.9-5.9H12Z",
  Facebook: "M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12Z",
  YouTube: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15V9l5.8 3-5.8 3Z",
  Email: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm17 2.2-7.4 5.6a1 1 0 0 1-1.2 0L4 7.2V17h16V7.2ZM5.4 7l6.6 5 6.6-5H5.4Z" };
type Name = keyof typeof P;

export const Icon = ({ n, className = "h-5 w-5" }: { n: Name; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}><path d={P[n]} /></svg>
);

export const waLink = (text = "Hi SeasonalWishes!") => `https://wa.me/${SETTINGS.whatsapp}?text=${encodeURIComponent(text)}`;

export function socials(): { n: Name; label: string; href: string }[] {
  return [
    ...(SETTINGS.whatsapp ? [{ n: "WhatsApp" as Name, label: "WhatsApp", href: waLink() }] : []),
    ...(SETTINGS.instagram ? [{ n: "Instagram" as Name, label: "Instagram", href: SETTINGS.instagram }] : []),
    ...(SETTINGS.facebook ? [{ n: "Facebook" as Name, label: "Facebook", href: SETTINGS.facebook }] : []),
    ...(SETTINGS.youtube ? [{ n: "YouTube" as Name, label: "YouTube", href: SETTINGS.youtube }] : []),
    { n: "Email", label: "Email", href: `mailto:${SETTINGS.contactEmail}` },
  ];
}

/** Round icon links (footer). */
export function SocialIcons() {
  return (
    <div className="flex gap-3">
      {socials().map((s) => (
        <a key={s.n} href={s.href} target={s.n === "Email" ? undefined : "_blank"} rel="noopener" aria-label={s.label} title={s.label}
          onClick={() => track("social_click", { network: s.n.toLowerCase(), where: "footer" })}
          className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"><Icon n={s.n} /></a>
      ))}
    </div>
  );
}

/** Big labelled buttons (contact page). */
export function ConnectList() {
  const hints: Record<Name, string> = { WhatsApp: "Fastest reply", Instagram: "@seasonalwishes.india", Facebook: "Our page", YouTube: "@SeasonalWishes", Email: SETTINGS.contactEmail };
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
      {socials().map((s) => (
        <a key={s.n} href={s.href} target={s.n === "Email" ? undefined : "_blank"} rel="noopener"
          onClick={() => track("social_click", { network: s.n.toLowerCase(), where: "contact" })}
          className={`flex items-center gap-3 rounded-2xl p-4 font-bold no-underline shadow-sm ring-1 ring-black/5 ${s.n === "WhatsApp" ? "bg-[#25D366] text-white" : "bg-white text-d"}`}>
          <Icon n={s.n} className="h-7 w-7" />
          <span><span className="block">{s.n === "WhatsApp" ? "Chat on WhatsApp" : s.label}</span><span className="block text-sm font-normal opacity-80">{hints[s.n]}</span></span>
        </a>
      ))}
    </div>
  );
}

/** Floating WhatsApp button on site pages, hidden where a sticky pay bar sits (personalise) and in admin. */
export function WhatsAppFab() {
  const path = usePathname() ?? "";
  // Only on help pages. Elsewhere people mistook this contact button for "share on WhatsApp".
  if (!SETTINGS.whatsapp || !["/contact", "/faq"].some((p) => path === p || path.startsWith(p + "/"))) return null;
  return (
    <a href={waLink()} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" title="Chat on WhatsApp"
      onClick={() => track("social_click", { network: "whatsapp", where: "fab" })}
      className="fixed bottom-4 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(0,0,0,.25)] transition hover:scale-105">
      <Icon n="WhatsApp" className="h-8 w-8" />
    </a>
  );
}
