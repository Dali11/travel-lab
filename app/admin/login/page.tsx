import type { Metadata } from "next";
import { Logo } from "@/components/ui/Header";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-shoal px-5 py-12">
      <div className="panel w-full max-w-[400px] p-7"><Logo className="h-16" /><h1 className="title-3 mt-6">Sign in to manage bookings</h1><LoginForm /></div>
    </main>
  );
}
