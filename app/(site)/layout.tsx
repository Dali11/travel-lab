import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
