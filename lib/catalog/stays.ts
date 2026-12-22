import type { Stay } from "./types";

/**
 * Places to stay.
 *
 * These are real, independently owned properties. Rates are published guide
 * figures collected on 22 December 2026, per adult sharing, and are only used to
 * estimate a trip; the operator's quote replaces them. Sources:
 *   Mvuu Camp, Mvuu Lodge  safarifind.com 2027 rate guide, siyabona.com
 *   Chelinda Lodge         safari.co.za rate page
 *   Mkulumadzi             safarifind.com 2026 guide
 *   all other rates        timbuktutravel.com "from" prices
 * A null rate means no published figure was found. Rates can be changed, and
 * properties hidden, in the admin area without touching this file.
 */
export const stays: Stay[] = [
  {
    slug: "mvuu-camp", name: "Mvuu Camp", destination: "liwonde", kind: "Camp", rooms: 12, photo: "elephants-river",
    summary: "The easier-going of the two Mvuu properties, on the Shire River and good with children.",
    features: ["On the Shire River inside the park", "Family-friendly", "Boat, vehicle and walking safaris"],
    rate: { low: 335, high: 380 }, covers: "Room, all meals and selected activities",
  },
  {
    slug: "mvuu-lodge", name: "Mvuu Lodge", destination: "liwonde", kind: "Lodge", rooms: 8, photo: "hippos",
    summary: "Eight tented rooms on a lagoon off the Shire, with hippos for neighbours.",
    features: ["Only eight rooms", "Set on a private lagoon", "Boat, vehicle and walking safaris"],
    rate: { low: 510, high: 560 }, covers: "Room, all meals and selected activities",
  },
  {
    slug: "kuthengo-camp", name: "Kuthengo Camp", destination: "liwonde", kind: "Camp", rooms: 4, photo: "hippo-egret",
    summary: "Four tents among fever trees and baobabs, looking over the river.",
    features: ["Four tents with their own bathrooms", "River views", "Strong for birding"],
    rate: { low: 420, high: 420 }, covers: null,
  },
  {
    slug: "pumulani", name: "Pumulani", destination: "cape-maclear", kind: "Lodge", rooms: 10, photo: "lake-sailboats",
    summary: "Ten large villas on the hillside above the lake, with an infinity pool.",
    features: ["Villas with separate lounges and verandas", "Infinity pool and beach", "Sailing, kayaking and snorkelling"],
    rate: { low: 360, high: 360 }, covers: null,
  },
  {
    slug: "mumbo-island-camp", name: "Mumbo Island Camp", destination: "cape-maclear", kind: "Island camp", rooms: 6, photo: "lake-island",
    summary: "A handful of thatched tents on an otherwise uninhabited island in the national park.",
    features: ["Reached by boat or kayak", "Off the grid", "Snorkelling from the rocks"],
    rate: { low: 510, high: 510 }, covers: null,
  },
  {
    slug: "domwe-island-camp", name: "Domwe Island Camp", destination: "cape-maclear", kind: "Island camp", rooms: 5, photo: "lake-paddle",
    summary: "Mumbo's simpler sister, on the largest island off Cape Maclear.",
    features: ["Small private beach", "Walking trails", "Suited to travellers happy with basics"],
    rate: { low: 80, high: 80 }, covers: null,
  },
  {
    slug: "kaya-mawa", name: "Kaya Mawa", destination: "likoma-island", kind: "Lodge", rooms: 10, photo: "lake-rocks",
    summary: "Stone cottages built into the boulders of a Likoma beach. A favourite for honeymoons.",
    features: ["Cottages on the water's edge", "Diving, sailing and paddling", "Quiet, private setting"],
    rate: { low: 610, high: 610 }, covers: null,
  },
  {
    slug: "blue-zebra", name: "Blue Zebra Island Lodge", destination: "salima", kind: "Lodge", rooms: 10, photo: "lake-umbrella",
    summary: "Tented chalets on Nankoma Island, twenty minutes by boat from the shore near Salima.",
    features: ["Infinity pool", "Kayaking and snorkelling", "Close enough for a weekend from Lilongwe"],
    rate: { low: 320, high: 320 }, covers: null,
  },
  {
    slug: "tongole", name: "Tongole Wilderness Lodge", destination: "nkhotakota", kind: "Lodge", rooms: 6, photo: "elephants",
    summary: "A remote lodge on the Bua River, deep in the Nkhotakota woodland.",
    features: ["Overlooks the river", "Guided walks and canoeing", "Very small and very quiet"],
    rate: { low: 710, high: 710 }, covers: null,
  },
  {
    slug: "ngala-beach-lodge", name: "Ngala Beach Lodge", destination: "nkhotakota", kind: "Lodge", rooms: 10, photo: "lake-shore",
    summary: "Beachfront rooms and a pool on the lakeshore north of Nkhotakota.",
    features: ["On the beach", "Infinity pool", "Restaurant known for lake fish"],
    rate: { low: 230, high: 230 }, covers: null,
  },
  {
    slug: "mkulumadzi", name: "Mkulumadzi", destination: "majete", kind: "Lodge", rooms: 8, photo: "elephant-dusk",
    summary: "Eight chalets where the Mkulumadzi River meets the Shire, inside a private concession.",
    features: ["Private verandas facing the river", "Drives, walks and boat trips", "Big Five reserve"],
    rate: { low: 385, high: 520 }, covers: null,
  },
  {
    slug: "thawale", name: "Thawale Lodge", destination: "majete", kind: "Lodge", rooms: 6, photo: "impalas",
    summary: "Tented chalets around a floodlit waterhole, run by the reserve itself.",
    features: ["Profits go back into the reserve", "Animals visit the waterhole", "No fences"],
    rate: { low: 270, high: 270 }, covers: null,
  },
  {
    slug: "chelinda-lodge", name: "Chelinda Lodge", destination: "nyika", kind: "Lodge", rooms: 7, photo: "zebra",
    summary: "Log cabins with open fires at 2,300 metres, looking across the grassland.",
    features: ["Log fire in every cabin", "Walks and drives from the door", "Hot showers after cold mornings"],
    rate: { low: 385, high: 450 }, covers: "Room, all meals and selected activities",
  },
  {
    slug: "lukwe-eco-camp", name: "Lukwe Eco Camp", destination: "livingstonia", kind: "Camp", rooms: 4, photo: "brick-church",
    summary: "Simple solar-powered cabins on the escarpment edge, with gardens that supply the kitchen.",
    features: ["Views over the lake", "Near Manchewe Falls", "Very basic, very cheap"],
    rate: { low: 15, high: 15 }, covers: null,
  },
  {
    slug: "mayoka-village", name: "Mayoka Village", destination: "nkhata-bay", kind: "Lodge", rooms: null, photo: "lake-boats",
    summary: "Chalets stepping down a rocky cove to the water. Sociable and good value.",
    features: ["Swim from the rocks", "Bar and restaurant over the lake", "Short walk from town"],
    rate: null, covers: null,
  },
  {
    slug: "kara-o-mula", name: "Kara O'Mula Country Lodge", destination: "mulanje", kind: "Lodge", rooms: null, photo: "highlands",
    summary: "A comfortable base at the foot of the mountain for before and after a climb.",
    features: ["Below the Mulanje massif", "Restaurant and garden", "Close to the trailheads"],
    rate: null, covers: null,
  },
  {
    slug: "huntingdon-house", name: "Huntingdon House", destination: "thyolo", kind: "Guesthouse", rooms: 5, photo: "tea-hills",
    summary: "The Satemwa tea family's 1930s home, now five rooms among the fields.",
    features: ["On a working tea estate", "Tea tastings and factory visits", "Gardens and verandas"],
    rate: { low: 490, high: 490 }, covers: null,
  },
  {
    slug: "chawani-bungalow", name: "Chawani Bungalow", destination: "thyolo", kind: "Guesthouse", rooms: 5, photo: "tea-hills",
    summary: "A self-catering farmhouse on the tea estate that sleeps ten. Good for groups.",
    features: ["Cook for yourselves", "Sleeps up to ten", "Walks from the door"],
    rate: { low: 40, high: 40 }, covers: "Room only, self-catering",
  },
  {
    slug: "zomba-forest-lodge", name: "Zomba Forest Lodge", destination: "zomba", kind: "Guesthouse", rooms: 4, photo: "forest-path",
    summary: "Four rooms in a former forester's cottage, surrounded by twenty acres of trees.",
    features: ["Forest trails from the garden", "Birding", "Small and personal"],
    rate: { low: 160, high: 160 }, covers: null,
  },
  {
    slug: "dedza-pottery-lodge", name: "Dedza Pottery Lodge", destination: "dedza", kind: "Lodge", rooms: null, photo: "village",
    summary: "Rooms beside a working pottery, handy for the Chongoni rock art.",
    features: ["Pottery workshops on site", "Restaurant", "Guides for the rock art"],
    rate: null, covers: null,
  },
  {
    slug: "latitude-13", name: "Latitude 13°", destination: "lilongwe", kind: "Hotel", rooms: 29, photo: "lilongwe-fields",
    summary: "A small design hotel with a pool, a good restaurant and its own water and power back-up.",
    features: ["Outdoor pool", "Restaurant and bar", "Easy for early and late flights"],
    rate: { low: 260, high: 260 }, covers: null,
  },
  {
    slug: "africa-house", name: "Africa House", destination: "lilongwe", kind: "Guesthouse", rooms: 10, photo: "lilongwe-fields",
    summary: "A converted family home full of African art. The simpler choice in the capital.",
    features: ["Ten rooms", "Garden", "Small gym"],
    rate: { low: 110, high: 110 }, covers: null,
  },
  {
    slug: "ryalls", name: "Protea Hotel Ryalls", destination: "blantyre", kind: "Hotel", rooms: 120, photo: "chiradzulu",
    summary: "Blantyre's long-standing central hotel, with a pool and full services.",
    features: ["City centre", "Pool", "Reliable for a night before a flight"],
    rate: { low: 190, high: 190 }, covers: null,
  },
  {
    slug: "leslie-lodge", name: "Leslie Lodge", destination: "blantyre", kind: "Guesthouse", rooms: 12, photo: "chiradzulu",
    summary: "A smart bed and breakfast in a quiet part of Blantyre.",
    features: ["Twelve rooms", "Garden", "Good value for the city"],
    rate: { low: 120, high: 120 }, covers: null,
  },
];
