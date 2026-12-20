import Legal from "@/components/Legal";
export const metadata = { title: "Terms" };
export default function Page() {
  return (
    <Legal title="Terms of use" updated="13 December 2026">
      <p>SeasonalWishes lets you send free animated greeting cards and buy personalized versions for personal, non-commercial use.</p>
      <h2>Your content</h2>
      <p>You are responsible for the names, messages and photos you add. Don&apos;t add anything offensive or anyone&apos;s photo without their permission.</p>
      <h2>Our designs</h2>
      <p>Card designs belong to SeasonalWishes. You can share the cards you make; you can&apos;t resell them.</p>
      <h2>Beta</h2>
      <p>The site is in beta. Features and prices may change.</p>
    </Legal>
  );
}
