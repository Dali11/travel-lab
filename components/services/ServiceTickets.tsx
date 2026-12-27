import Link from "next/link";
import { contactLink, services } from "@/lib/services";

/** The other services, as tickets: tear off the stub to ask. */
export function ServiceTickets({ headingLevel: Heading = "h2" }: { headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {services.map((s) => (
        <li key={s.topic} className="ticket group relative grid grid-rows-[1fr_auto]">
          <div className="p-5 pb-6">
            <Heading className="title-3">{s.name}</Heading>
            <p className="mt-2">{s.text}</p>
          </div>
          <div className="ticket-stub px-5 py-4">
            <Link href={contactLink(s.topic)} className="link after:absolute after:inset-0">Ask for a price</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
