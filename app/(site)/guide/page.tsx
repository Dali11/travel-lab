import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";

export const metadata: Metadata = { title: "Travel guide", description: "Visas, health, seasons, flights, money and driving in Malawi, for people planning a trip." };

/** Visa rules checked 22 December 2026 against visasnews.com and nyasa-travel.com. */
const CHECKED = "22 December 2026";

const SECTIONS = [["visas", "Visas"], ["when", "When to go"], ["flights", "Flights"], ["money", "Money"], ["health", "Health"], ["roads", "Getting around"], ["phones", "Phones and power"]];

const SEASONS = [
  { name: "May to August", text: "Dry and mild, with cold nights in the highlands. The bush thins out and animals gather by water. Mulanje can be misty.", note: "July and August are the busiest weeks." },
  { name: "September to November", text: "Hot and dry, and the best game viewing of the year. The lake is at its warmest and clearest.", note: "Lodge rates are at their highest from July." },
  { name: "December to April", text: "The rains. Mornings are often clear, the country turns green, birds arrive and tea is picked. Some park tracks close.", note: "Lower rates, and a 4x4 matters more." },
];

export default function GuidePage() {
  return (
    <>
      <PageHead title="Before you travel to Malawi"><p>The practical things to sort out once you know your dates.</p></PageHead>
      <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 lg:grid">{SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`} className="link inline-block py-1">{label}</a></li>)}</ul>
        </nav>
        <div className="grid max-w-[720px] gap-14 [&_h2]:text-[1.8rem] [&_p+p]:mt-4 [&_section>h2+*]:mt-4">
          <section id="visas">
            <h2>Visas</h2>
            <p>The rules changed on 3 January 2026. Many nationalities that could enter without a visa since 2024 now need one again, including travellers from the United Kingdom, the United States, Canada, Australia and most of the European Union.</p>
            <p>Many visitors from SADC and COMESA countries stay exempt, but not from countries that ask Malawians for a visa. Check your own nationality before you book flights.</p>
            <p>A single-entry tourist visa was listed at US$50 on the e-Visa portal. Apply at least two weeks ahead at <a className="link" href="https://evisa.gov.mw/">evisa.gov.mw</a>, which has the current rule and fee for your passport.</p>
            <p className="hint">Checked {CHECKED}. The official portal overrides anything written here.</p>
          </section>
          <section id="when">
            <h2>When to go</h2>
            <div>{SEASONS.map((s) => <div key={s.name} className="border-t border-line py-5"><h3 className="title-3">{s.name}</h3><p className="mt-1.5">{s.text}</p><p className="hint !mt-1.5">{s.note}</p></div>)}</div>
          </section>
          <section id="flights">
            <h2>Flights</h2>
            <p>Lilongwe (LLW) is the main airport. Ethiopian Airlines connects through Addis Ababa, Kenya Airways through Nairobi and Airlink through Johannesburg. Blantyre (BLZ) has fewer flights and suits trips that start or end in the south.</p>
            <p>There are no direct flights from Europe, North America or Asia. If the fare allows it, land in Lilongwe and leave from Blantyre, and you will not have to drive back.</p>
            <p>Likoma Island is reached by light aircraft from Lilongwe. We arrange that with your trip. Airlines change their schedules often, so check before you plan around one.</p>
          </section>
          <section id="money">
            <h2>Money</h2>
            <p>The currency is the Malawian kwacha. Lodges usually quote in US dollars. Towns have cash machines, but they can run out or limit what you take, so withdraw before you leave Lilongwe or Blantyre.</p>
            <p>Cards work at larger hotels and some lodges. For markets, fuel, tips and small places, carry kwacha.</p>
          </section>
          <section id="health">
            <h2>Health</h2>
            <p>Malaria is present all year across most of the country. See a travel clinic at least four to six weeks before you leave about tablets and vaccinations.</p>
            <p>You will be asked for a yellow fever certificate if you arrive from a country where it is a risk. Bilharzia occurs in Lake Malawi, so ask about a check-up after swimming.</p>
            <p>Buy insurance that covers medical evacuation. Serious cases are usually flown to South Africa.</p>
          </section>
          <section id="roads">
            <h2>Getting around</h2>
            <p>Our estimates include a private vehicle with a driver. Main roads are tarred but slow: expect potholes, police checks, bicycles and animals. We plan all driving in daylight.</p>
            <p>If you would rather drive yourself, tell us in your notes. Traffic keeps left, and Nyika, Livingstonia and most park roads need a 4x4. Fuel shortages do happen, so fill up whenever you can.</p>
          </section>
          <section id="phones">
            <h2>Phones and power</h2>
            <p>Airtel and TNM sell SIM cards at the airports and in towns. You will need your passport to register one. Signal is fair along main roads and weak or absent in the parks.</p>
            <p>Sockets take the British three-pin plug. Power cuts are common, and remote lodges run on solar, so bring a power bank and a torch.</p>
          </section>
          <p><Link href="/trips" className="btn btn-go">Choose a trip</Link></p>
        </div>
      </div>
    </>
  );
}
