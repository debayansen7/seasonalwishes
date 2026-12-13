import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Refunds" };
export default function Page() {
  return (
    <Legal title="Refund policy" updated="13 December 2026">
      <p>Personalized cards are digital and delivered instantly.</p>
      <p>If your card doesn&apos;t download, has a mistake we caused, or you were charged twice, email {SETTINGS.contactEmail} within 7 days with your order link. We&apos;ll fix the card or refund you in full to the original payment method within 7 working days.</p>
      <p>We can&apos;t refund a card that was delivered correctly because of a typo in the names you entered, but we&apos;ll help you fix it.</p>
    </Legal>
  );
}
