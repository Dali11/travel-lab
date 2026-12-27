import type { Trip } from "./types";

/** Ready-made trips. Prices are never written here: they come from the stops. */
export const trips: Trip[] = [
  {
    slug: "lake-and-safari", name: "Lake and safari", photo: "elephants", interests: ["lake", "wildlife", "family"], start: "lilongwe", end: "lilongwe",
    summary: "Liwonde's river and Cape Maclear's islands. The best first trip to Malawi.",
    pitch: "If you only come once, come for this. You see elephants and hippos from a boat, then spend three nights by the lake doing as much or as little as you like.",
    stops: [
      { destination: "lilongwe", nights: 1, stay: "africa-house", activities: [] },
      { destination: "liwonde", nights: 2, stay: "mvuu-camp", activities: ["shire-boat-safari"] },
      { destination: "cape-maclear", nights: 3, stay: "pumulani", activities: ["cape-maclear-snorkel", "island-kayak"] },
    ],
    notes: [
      "Land, rest and withdraw some kwacha. The drive starts after breakfast the next day.",
      "Two nights inside the park give you four chances to go out: early and late, by boat, vehicle or on foot.",
      "Drive to the lake and stop moving for three nights. Snorkel, paddle to an island, or stay on the beach.",
    ],
  },
  {
    slug: "long-weekend-on-the-lake", name: "Long weekend on the lake", photo: "lake-umbrella", interests: ["lake", "family"], start: "lilongwe", end: "lilongwe",
    summary: "Two island nights, under two hours from Lilongwe.",
    pitch: "Leave the city on Friday, wake up on an island. A short break for residents, or an easy ending to a work trip.",
    stops: [{ destination: "salima", nights: 2, stay: "blue-zebra", activities: ["island-kayak"] }],
    notes: ["A short drive, a twenty-minute boat ride, and then nothing you have to do. Kayaks and snorkels are at the lodge."],
  },
  {
    slug: "southern-highlands", name: "Tea, forest and Mulanje", photo: "chiradzulu", interests: ["hiking", "tea", "culture"], start: "blantyre", end: "blantyre",
    summary: "Zomba's forests, a day on Mulanje and a night among the tea.",
    pitch: "For walkers. Short drives, cool air and a mountain in the middle, with a comfortable old tea house to finish.",
    stops: [
      { destination: "zomba", nights: 2, stay: "zomba-forest-lodge", activities: ["zomba-plateau-walk"] },
      { destination: "mulanje", nights: 2, stay: "kara-o-mula", activities: ["mulanje-guided-hike"] },
      { destination: "thyolo", nights: 1, stay: "huntingdon-house", activities: ["tea-tasting"] },
    ],
    notes: [
      "Warm up on the plateau: waterfalls, forest paths and a first look at Mulanje across the plain.",
      "A full day on the mountain with a guide. We can add hut nights if you want to go higher.",
      "Rest your legs on a veranda, then taste what the estate makes before the short drive to Blantyre.",
    ],
  },
  {
    slug: "likoma-honeymoon", name: "Likoma island honeymoon", photo: "lake-rocks", interests: ["honeymoon", "lake"], start: "lilongwe", end: "lilongwe",
    summary: "Fly to a small island and stay put.",
    pitch: "One flight, one beach, four nights. For couples who have had enough of planning things.",
    stops: [
      { destination: "lilongwe", nights: 1, stay: "latitude-13", activities: [] },
      { destination: "likoma-island", nights: 4, stay: "kaya-mawa", activities: ["sunset-with-skipper", "cape-maclear-snorkel"] },
    ],
    notes: [
      "A quiet first night in the capital, timed around the flight to the island.",
      "Four nights in a cottage by the water. Dive, sail, walk to the cathedral, or do none of it.",
    ],
  },
  {
    slug: "majete-and-tea", name: "Big Five and tea", photo: "elephant-dusk", interests: ["wildlife", "tea", "honeymoon"], start: "blantyre", end: "blantyre",
    summary: "Three days in Majete, then a slow finish in Thyolo.",
    pitch: "A compact safari for people flying in and out of Blantyre, with no drive longer than about three hours.",
    stops: [
      { destination: "majete", nights: 3, stay: "thawale", activities: ["majete-game-drive", "guided-bush-walk"] },
      { destination: "thyolo", nights: 2, stay: "huntingdon-house", activities: ["tea-tasting"] },
    ],
    notes: [
      "Drives, a walk and long middays by the waterhole. Three nights give you a fair chance at the shyer animals.",
      "Up into cooler hills for tea, gardens and good food.",
    ],
  },
  {
    slug: "northern-highlands", name: "The far north", photo: "highlands", interests: ["hiking", "culture", "lake", "wildlife"], start: "lilongwe", end: "lilongwe",
    summary: "Nkhata Bay, the Livingstonia escarpment and three nights on Nyika.",
    pitch: "The Malawi that few visitors reach. Long drives and simple nights on the way, and the plateau at the end of them.",
    stops: [
      { destination: "nkhata-bay", nights: 2, stay: "mayoka-village", activities: ["village-day"] },
      { destination: "livingstonia", nights: 1, stay: "lukwe-eco-camp", activities: [] },
      { destination: "nyika", nights: 3, stay: "chelinda-lodge", activities: ["nyika-walking-safari"] },
      { destination: "nkhata-bay", nights: 1, stay: "mayoka-village", activities: [] },
    ],
    notes: [
      "Break the journey by the water, and spend a day with a lakeshore host.",
      "Climb the hairpins to the old mission, the waterfall and the view.",
      "Three nights at 2,300 metres. Walk by day and sit by the fire at night.",
      "One more swim before the long road back to Lilongwe.",
    ],
  },
  {
    slug: "malawi-in-two-weeks", name: "Malawi in two weeks", photo: "lake-fisher", interests: ["lake", "wildlife", "hiking", "culture", "tea"], start: "lilongwe", end: "blantyre",
    summary: "Culture, lake, safari, forest and tea, ending in Blantyre.",
    pitch: "One route that takes in most of what makes the country worth the flight, without driving the same road twice.",
    stops: [
      { destination: "lilongwe", nights: 1, stay: "latitude-13", activities: [] },
      { destination: "nkhotakota", nights: 2, stay: "ngala-beach-lodge", activities: ["guided-bush-walk"] },
      { destination: "cape-maclear", nights: 3, stay: "pumulani", activities: ["cape-maclear-snorkel", "sunset-with-skipper"] },
      { destination: "liwonde", nights: 3, stay: "mvuu-camp", activities: ["shire-boat-safari", "guided-bush-walk"] },
      { destination: "zomba", nights: 1, stay: "zomba-forest-lodge", activities: [] },
      { destination: "mulanje", nights: 2, stay: "kara-o-mula", activities: ["mulanje-guided-hike"] },
      { destination: "thyolo", nights: 1, stay: "huntingdon-house", activities: ["tea-tasting"] },
    ],
    notes: [
      "Settle in and sort out cash and a SIM card.",
      "Beach mornings, with a day in the reserve next door.",
      "The heart of the trip: islands, fish and slow evenings.",
      "Three nights on the river with time for every kind of safari.",
      "A cool night in the forest to break the drive.",
      "One big day on the mountain, one gentle one at its foot.",
      "Tea, a garden and a short drive to your flight.",
    ],
  },
];
