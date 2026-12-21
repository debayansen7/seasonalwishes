import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Contact" };
export default function Page() {
  return (
    <Legal title="Contact us" updated="21 December 2026">
      <p>Questions about an order, refunds or your data. We reply within 1 working day.</p>
      <ul>
        <li><strong>Operated by:</strong> {SETTINGS.operator.name}</li>
        <li><strong>Email:</strong> <a className="text-pine underline" href={`mailto:${SETTINGS.contactEmail}`}>{SETTINGS.contactEmail}</a></li>
        <li><strong>Phone:</strong> <a className="text-pine underline" href={`tel:${SETTINGS.operator.phoneTel}`}>{SETTINGS.operator.phone}</a></li>
        <li><strong>Address:</strong> {SETTINGS.operator.address}</li>
      </ul>
      <p>Include your order link if your question is about a personalized card.</p>
    </Legal>
  );
}
