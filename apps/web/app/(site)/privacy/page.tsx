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
        <li>For paid cards: the names and message you typed, your email, the photo if you added one, and payment status. Payments are handled by Razorpay; we never see your card or UPI details.</li>
        <li>Basic, anonymous usage counts (which cards are viewed and downloaded).</li>
      </ul>
      <h2>Phone numbers and recipient emails</h2>
      <p>When you send a free card we ask for your name and mobile number. Your name shows on the card. Your number is used to keep senders real and stop spam, and we only message you if you tick the box to get new cards and reminders. When you pay to personalise a card, we ask for the recipient&apos;s email only to deliver that card to them. We never use it for marketing, and we never sell or share either.</p>
      <h2>Photos</h2>
      <p>If you add a photo to a paid card, it is stored on our server with that card so it shows when the person you send it to opens your private link. It is not shown anywhere else or used for anything else. Email us and we delete it. Only add photos of people who are happy for you to use them.</p>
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
