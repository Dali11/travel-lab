import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";
import { getSettings } from "@/lib/catalog/server";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { contactPhone, whatsapp } = await getSettings();
  return (
    <>
      <Header phone={contactPhone} whatsapp={whatsapp} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
