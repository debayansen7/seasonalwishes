import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { WhatsAppFab } from "@/components/Social";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
