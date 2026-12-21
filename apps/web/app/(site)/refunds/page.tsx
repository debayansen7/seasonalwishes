import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Refunds and cancellations" };
export default function Page() {
  return (
    <Legal title="Refund and cancellation policy" updated="21 December 2026">
      <p>Personalized cards are digital and delivered instantly after payment.</p>
      <h2>Cancellations</h2>
      <p>Because the card is delivered as soon as you pay, a paid order can&apos;t be cancelled. Free cards need no payment and nothing to cancel.</p>
      <h2>Refunds</h2>
      <p>Email {SETTINGS.contactEmail} or call {SETTINGS.operator.phone} within 7 days of payment, with your order link, if:</p>
      <ul>
        <li>your card didn&apos;t open or download,</li>
        <li>the card has a mistake we caused, or</li>
        <li>you were charged twice for the same order.</li>
      </ul>
      <p>We will fix the card, or refund you in full to the original payment method. Approved refunds are started within 2 working days and usually reach your account within 5 to 7 working days, depending on your bank.</p>
      <p>We can&apos;t refund a card that was delivered correctly with a typo in the names or message you entered, but we&apos;ll help you fix it.</p>
    </Legal>
  );
}
