/** Services named in the company's logo. Prices and details come in the reply, so none are stated here. */
export type Service = { topic: string; name: string; text: string; tell: string };

export const services: Service[] = [
  { topic: "Air tickets", name: "Air tickets", text: "Flights to and from Malawi, priced separately from the rest of your trip.", tell: "Where you fly from, your dates and how many are travelling." },
  { topic: "Visas", name: "Visa help", text: "Help with your application if your passport needs a visa for Malawi.", tell: "Your nationality and when you plan to arrive." },
  { topic: "Airport transfers", name: "Airport transfers", text: "Transport between the airport and where you are staying.", tell: "Your flight number, arrival time and where you are staying." },
  { topic: "Short courses", name: "Travel and ticketing courses", text: "Short courses for people who want to learn travel and air ticketing.", tell: "What you want to learn and any experience you have." },
];

export const contactLink = (topic: string) => `/contact?topic=${encodeURIComponent(topic)}`;
