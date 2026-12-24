import Link from "next/link";
import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap min-h-[50vh] py-20">
        <h1 className="title-1">This page does not exist</h1>
        <p className="mt-4 max-w-[52ch] text-lg">The address may be mistyped, or the page may have moved when we rebuilt the site.</p>
        <div className="mt-7 flex flex-wrap items-center gap-6"><Link href="/trips" className="btn btn-go">See the trips</Link><Link href="/" className="link">Go to the home page</Link></div>
      </main>
      <Footer />
    </>
  );
}
