import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Privacy" };
export default function Page() {
  return (
    <Legal title="Privacy policy" updated="13 December 2026">
      <h2>What we collect</h2>
      <ul>
        <li>Your email address, when you download a free card. We use it to send you a copy of the card.</li>
        <li>Whether you agreed to festival emails, and when. We only send those if you ticked the box.</li>
        <li>For paid cards: the names and message you typed, your email or WhatsApp number, and payment status. Card payments are handled by our payment provider; we never see your card or UPI details.</li>
        <li>Basic, anonymous usage counts (which cards are viewed and downloaded).</li>
      </ul>
      <h2>Photos</h2>
      <p>Face photos are placed on the card inside your browser. They are not uploaded to our servers. Only add photos of people who are happy for you to use them.</p>
      <h2>Your choices</h2>
      <ul>
        <li>Every festival email has an unsubscribe link.</li>
        <li>Ask us to delete your data at any time: {SETTINGS.contactEmail}.</li>
      </ul>
      <h2>Laws</h2>
      <p>We handle personal data in line with India&apos;s Digital Personal Data Protection Act, 2023, and the EU GDPR for visitors in Europe.</p>
    </Legal>
  );
}
