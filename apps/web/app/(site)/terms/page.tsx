import Link from "next/link";
import Legal from "@/components/Legal";
import { SETTINGS } from "@/lib/settings";
export const metadata = { title: "Terms" };
export default function Page() {
  return (
    <Legal title="Terms and conditions" updated="21 December 2026">
      <p>These terms apply when you use seasonalwishes.com or buy a card from it. {SETTINGS.siteName} is operated by {SETTINGS.operator.name}, an individual based in Kolkata, India. By using the site or paying for a card you agree to these terms.</p>
      <h2>What we offer</h2>
      <p>Free animated greeting cards you can send by link, and paid personalized cards that show the recipient&apos;s name, your message and, on some cards, a photo. All cards are digital. Nothing is shipped.</p>
      <h2>Prices and payment</h2>
      <ul>
        <li>Prices are in Indian rupees (INR) and shown on the card page before you pay.</li>
        <li>Payments are processed by Razorpay (UPI, cards, net banking, wallets). We never see or store your card or UPI details.</li>
        <li>An order is confirmed only when Razorpay confirms the payment.</li>
        <li>We currently sell only to customers paying in India.</li>
      </ul>
      <h2>Delivery</h2>
      <p>Your personalized card is delivered instantly online as a private link, shown after payment and sent to the email address you give. See <Link className="text-pine underline" href="/shipping">Shipping and delivery</Link>.</p>
      <h2>Cancellations and refunds</h2>
      <p>Because cards are delivered instantly, an order can&apos;t be cancelled once paid. If something goes wrong on our side we fix the card or refund you in full. See the <Link className="text-pine underline" href="/refunds">Refund and cancellation policy</Link>.</p>
      <h2>Your content</h2>
      <p>You are responsible for the names, messages and photos you add. Don&apos;t add anything unlawful or offensive, or anyone&apos;s photo without their permission. We may remove a card that breaks this rule.</p>
      <h2>Our designs</h2>
      <p>Card designs belong to {SETTINGS.siteName}. You may share the cards you make for personal, non-commercial use. You may not resell or copy them.</p>
      <h2>Liability</h2>
      <p>We provide the site as is. If we are responsible for a problem with a paid card, our liability is limited to the amount you paid for that card.</p>
      <h2>Changes</h2>
      <p>We may update these terms or our prices. The version on this page at the time you pay applies to your order.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. Courts in Kolkata, West Bengal have jurisdiction over any dispute.</p>
    </Legal>
  );
}
