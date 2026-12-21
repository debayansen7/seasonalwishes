import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Shipping and delivery" };
export default function Page() {
  return (
    <Legal title="Shipping and delivery policy" updated="21 December 2026">
      <p>{SETTINGS.siteName} sells digital greeting cards only. Nothing is shipped and there are no shipping charges.</p>
      <h2>How you receive your card</h2>
      <ul>
        <li>Free cards open straight away and can be shared by link.</li>
        <li>Paid cards are delivered instantly after payment as a private link on the order page. The link is also emailed to the address you enter at checkout.</li>
        <li>Delivery is online and works anywhere in India.</li>
      </ul>
      <h2>If you didn&apos;t get it</h2>
      <p>If the order page doesn&apos;t show your card or the email doesn&apos;t arrive within 30 minutes (check spam), email {SETTINGS.contactEmail} or call {SETTINGS.operator.phone} with your payment reference and we&apos;ll send it again.</p>
    </Legal>
  );
}
