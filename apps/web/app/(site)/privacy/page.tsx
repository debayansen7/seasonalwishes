import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Privacy" };
export default function Page() {
  return (
    <Legal title="Privacy policy" updated="26 December 2026">
      <h2>What we collect</h2>
      <ul>
        <li>Your email address, when you download a free card. We use it to send you a copy of the card.</li>
        <li>Whether you agreed to emails about new cards and offers, and when. We only send those if you ticked the box, on a card order or a download.</li>
        <li>For paid cards: the names and message you typed, your email, the photo if you added one, and payment status. Payments are handled by Razorpay; we never see your card or UPI details.</li>
        <li>Basic, anonymous usage counts (which cards are viewed and downloaded).</li>
        <li>If you were sent a card with a personal link, we record when that link was opened, how many times, and whether the card was played. The link carries only a random code: we don&apos;t store your name or phone number with it.</li>
      </ul>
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
