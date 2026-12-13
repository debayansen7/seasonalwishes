import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Contact" };
export default function Page() {
  return (
    <Legal title="Contact" updated="13 December 2026">
      <p>Questions, refunds or data requests: <a className="text-gold underline" href={`mailto:${SETTINGS.contactEmail}`}>{SETTINGS.contactEmail}</a></p>
      <p>Include your order link if your question is about a personalized card.</p>
    </Legal>
  );
}
