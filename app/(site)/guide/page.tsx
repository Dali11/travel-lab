import type { Metadata } from "next";
import Link from "next/link";
import { FlightsIn } from "@/components/guide/FlightsIn";
import { MoneyCheck } from "@/components/guide/MoneyCheck";
import { SeasonPicker } from "@/components/guide/SeasonPicker";
import { VisaCheck } from "@/components/guide/VisaCheck";
import { Photo } from "@/components/ui/Photo";
import { getCatalog } from "@/lib/catalog/server";
import { monthOf, today } from "@/lib/dates";
import { CHECKED } from "@/lib/travel-facts";

export const metadata: Metadata = { title: "Travel guide", description: "Visas, health, seasons, flights, money and driving in Malawi, for people planning a trip." };

const SECTIONS = [["visas", "Visas"], ["when", "When to go"], ["flights", "Flights"], ["money", "Money"], ["health", "Health"], ["roads", "Getting around"], ["phones", "Phones and power"]];

export const revalidate = 3600;

export default async function GuidePage() {
  const { rates } = await getCatalog();
  return (
    <>
      <section className="on-dark relative isolate flex min-h-[min(52svh,460px)] items-end bg-deep text-white">
        <div className="absolute inset-0 -z-10 overflow-hidden"><div className="drift absolute inset-0"><Photo id="palm-sunset" sizes="100vw" priority /></div><div className="trip-shade absolute inset-0" /></div>
        <div className="wrap pt-24 pb-8 md:pb-12"><h1 className="title-1 max-w-[16ch]">Before you travel to Malawi</h1><p className="mt-4 text-lg">The practical things to sort out once you know your dates.</p></div>
      </section>
      <div className="wrap grid gap-x-16 gap-y-10 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)] lg:pt-14">
        <nav aria-label="On this page" className="sticky top-[68px] z-20 -mx-5 border-b border-line bg-white px-5 md:-mx-8 md:px-8 lg:top-24 lg:mx-0 lg:self-start lg:border-0 lg:px-0">
          <ul className="flex gap-x-6 overflow-x-auto [scrollbar-width:none] lg:grid">{SECTIONS.map(([id, label]) => <li key={id} className="shrink-0"><a href={`#${id}`} className="link inline-block py-3.5 lg:py-1">{label}</a></li>)}</ul>
        </nav>
        <div className="grid max-w-[760px] grid-cols-[minmax(0,1fr)] gap-20 [&_section]:scroll-mt-[140px] lg:[&_section]:scroll-mt-24 [&_.words>p]:max-w-[64ch] [&_.words>p+p]:mt-4">
          <section id="visas">
            <h2 className="title-2">Visas</h2>
            <div className="mt-5 rounded-panel border border-line p-5 md:p-7"><VisaCheck /></div>
            <div className="words mt-6">
              <p>Since 24 February 2026, Malawi has put countries into two groups. Travellers from the first must have a visa or approval before they leave home. Travellers from the second, which includes the United Kingdom, the United States, Canada, Australia and European Union countries, can also get one on arrival.</p>
              <p>A single-entry visa is listed at US$50, and one for several visits within six months at US$150. Online applications at <a className="link" href="https://evisa.gov.mw/">evisa.gov.mw</a> take about three working days. Apply two weeks ahead to be safe, and print the visa.</p>
              <p>If you pay on arrival, bring US dollars in cash, in notes printed after 2017. Your passport needs at least six months left on it and two blank pages.</p>
              <p className="hint">Checked {CHECKED} against the e-Visa portal and the <a className="link" href="https://www.gov.uk/foreign-travel-advice/malawi/entry-requirements">UK</a>, <a className="link" href="https://travel.state.gov/en/international-travel/travel-advisories/malawi.html">US</a> and <a className="link" href="https://travel.gc.ca/destinations/Malawi">Canadian</a> travel advice. Rules change often, and the official portal overrides anything written here.</p>
            </div>
          </section>
          <section id="when">
            <h2 className="title-2 mb-5">When to go</h2>
            <SeasonPicker month={monthOf(today())} />
          </section>
          <section id="flights">
            <h2 className="title-2">Flights</h2>
            <div className="mt-5 flex flex-col overflow-hidden rounded-panel bg-deep p-5 md:p-7"><FlightsIn className="flex-1" /></div>
            <div className="words mt-5">
            <p>Lilongwe (LLW) is the main airport. Blantyre (BLZ) has flights from Johannesburg and Addis Ababa, and suits trips that start or end in the south.</p>
            <p>There are no direct flights from Europe, North America or Asia. If the fare allows it, land in Lilongwe and leave from Blantyre, and you will not have to drive back.</p>
            <p>Likoma Island is reached by light aircraft from Lilongwe. We arrange that with your trip. Airlines change their schedules often, so check before you plan around one.</p>
            </div>
          </section>
          <section id="money">
            <h2 className="title-2">Money</h2>
            <div className="mt-5 rounded-panel bg-[#f1ece0] p-5 md:p-7"><MoneyCheck rates={rates} /></div>
            <div className="words mt-5">
            <p>The currency is the Malawian kwacha. Lodges usually quote in US dollars. Towns have cash machines, but they can run out or limit what you take, so withdraw before you leave Lilongwe or Blantyre.</p>
            <p>Cards work at larger hotels and some lodges. For markets, fuel, tips and small places, carry kwacha.</p>
            <p>Declare all your foreign cash when you arrive and when you leave. Undeclared money can be taken from you. The limits change, so check <a className="link" href="https://www.gov.uk/foreign-travel-advice/malawi/entry-requirements">current advice</a> if you carry more than US$1,000.</p>
            </div>
          </section>
          <section id="health">
            <h2 className="title-2">Health</h2>
            <div className="words mt-5">
            <p>Malaria is present all year across most of the country. See a travel clinic at least four to six weeks before you leave about tablets and vaccinations.</p>
            <p>You will be asked for a yellow fever certificate if you arrive from a country where it is a risk. Bilharzia occurs in Lake Malawi, so ask about a check-up after swimming.</p>
            <p>Buy insurance that covers medical evacuation. Serious cases are usually flown to South Africa.</p>
            </div>
          </section>
          <section id="roads">
            <h2 className="title-2">Getting around</h2>
            <div className="words mt-5">
            <p>Our estimates include a private vehicle with a driver. Main roads are tarred but slow: expect potholes, police checks, bicycles and animals. We plan all driving in daylight.</p>
            <p>If you would rather drive yourself, tell us in your notes. Traffic keeps left, and Nyika, Livingstonia and most park roads need a 4x4. Fuel shortages do happen, so fill up whenever you can.</p>
            </div>
          </section>
          <section id="phones">
            <h2 className="title-2">Phones and power</h2>
            <div className="words mt-5">
            <p>Airtel and TNM sell SIM cards at the airports and in towns. You will need your passport to register one. Signal is fair along main roads and weak or absent in the parks.</p>
            <p>Sockets take the British three-pin plug. Power cuts are common, and remote lodges run on solar, so bring a power bank and a torch.</p>
            </div>
          </section>
          <p><Link href="/trips" className="btn btn-go">Choose a trip</Link></p>
        </div>
      </div>
    </>
  );
}
