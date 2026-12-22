import type { Destination } from "./types";

/** Coordinates mark the usual base for visitors, not the centre of a reserve. */
export const destinations: Destination[] = [
  {
    slug: "cape-maclear", name: "Cape Maclear", region: "South", lat: -14.02, lng: 34.84,
    summary: "A fishing village inside Lake Malawi National Park, with islands you can kayak to.",
    story: [
      "Cape Maclear, also called Chembe, sits on a wide sandy bay at the tip of the Nankumba Peninsula. The bay, the hills behind it and the islands offshore are part of Lake Malawi National Park, a UNESCO World Heritage Site listed for its cichlid fish.",
      "Most of what you do here starts from the beach: paddling to Thumbi or Domwe island, snorkelling over the boulders, or going out with a skipper at the end of the day.",
    ],
    goodToKnow: [
      "About three and a half to four hours by road from Lilongwe.",
      "Bilharzia is present in the lake. Ask a doctor or pharmacist about a test or treatment after your trip.",
      "Bring cash. Card machines are not something to rely on in the village.",
    ],
    bestMonths: [5, 6, 7, 8, 9, 10, 11], suggestedNights: [2, 4], interests: ["lake", "family", "honeymoon"], photo: "lake-island",
  },
  {
    slug: "likoma-island", name: "Likoma Island", region: "North", lat: -12.07, lng: 34.73,
    summary: "A small Malawian island close to the Mozambican shore, with quiet beaches and a huge cathedral.",
    story: [
      "Likoma belongs to Malawi but lies only a few kilometres from Mozambique. It covers about 18 square kilometres, has few vehicles, and is easy to explore on foot or by bicycle.",
      "St Peter's Cathedral, begun by Anglican missionaries in 1903, is one of the largest churches in this part of Africa. The rest of the island is baobabs, villages and beaches.",
    ],
    goodToKnow: [
      "The practical way in is a light aircraft from Lilongwe. Flights run when there are enough passengers, so dates can move.",
      "Boats also cross from Nkhata Bay, but the timetable changes and the water can be rough.",
      "Plan at least three nights to make the journey worthwhile.",
    ],
    bestMonths: [4, 5, 6, 7, 8, 9, 10, 11], suggestedNights: [3, 5], interests: ["lake", "honeymoon", "culture"], photo: "lake-rocks",
  },
  {
    slug: "salima", name: "Salima and Senga Bay", region: "Central", lat: -13.73, lng: 34.6,
    summary: "The closest beaches to Lilongwe, and the boat to Nankoma Island.",
    story: [
      "Senga Bay is where Lilongwe goes for the weekend. The road is short, the beaches are wide, and boats leave for the Marelli islands offshore.",
      "It suits a first or last stop, when you want the lake without another long drive.",
    ],
    goodToKnow: [
      "About an hour and a half to two hours by road from Lilongwe.",
      "Weekends and Malawian public holidays are busy. Midweek is calmer.",
    ],
    bestMonths: [5, 6, 7, 8, 9, 10, 11], suggestedNights: [1, 3], interests: ["lake", "family"], photo: "lake-umbrella",
  },
  {
    slug: "nkhotakota", name: "Nkhotakota", region: "Central", lat: -12.85, lng: 34.12,
    summary: "Miombo woodland and the Bua River, in a reserve restocked with elephants.",
    story: [
      "Nkhotakota is Malawi's oldest wildlife reserve. African Parks took over its management in 2015 and moved around 500 elephants here from Liwonde and Majete in 2016 and 2017.",
      "It is hilly, wooded and quiet. You come for walking, canoeing and the river, and any animals you meet are a bonus.",
    ],
    goodToKnow: [
      "Game viewing is harder here than in Liwonde or Majete because the woodland is thick.",
      "The lakeshore is close, so it pairs well with a few beach nights.",
    ],
    bestMonths: [5, 6, 7, 8, 9, 10], suggestedNights: [2, 3], interests: ["wildlife", "hiking"], photo: "nkhotakota",
  },
  {
    slug: "liwonde", name: "Liwonde National Park", region: "South", lat: -14.85, lng: 35.3,
    summary: "Elephants, hippos and boat safaris on the Shire River.",
    story: [
      "The Shire River runs the length of Liwonde, and the best way to see the park is from a boat on it. Elephants come down to drink, hippos crowd the lagoons, and the birdlife is among the richest in the country.",
      "African Parks has managed Liwonde since 2015. Cheetahs were brought back in 2017 and lions in 2018, and the park also has black rhino.",
    ],
    goodToKnow: [
      "The dry months bring animals to the river. From December to April some tracks close and grass is high.",
      "Malaria is present. Speak to a travel clinic about tablets before you come.",
      "Most lodges include boat trips, drives and walks in the nightly rate.",
    ],
    bestMonths: [5, 6, 7, 8, 9, 10, 11], suggestedNights: [2, 3], interests: ["wildlife", "family", "honeymoon"], photo: "elephants",
  },
  {
    slug: "majete", name: "Majete Wildlife Reserve", region: "South", lat: -15.9, lng: 34.73,
    summary: "Malawi's Big Five reserve, less than two hours from Blantyre.",
    story: [
      "By 2003 Majete had been emptied by poaching. African Parks took it on that year and rebuilt it, and it now holds lion, leopard, elephant, buffalo and black rhino.",
      "The reserve is lower and hotter than the highlands around Blantyre, with the Shire River along its edge and thick bush inland.",
    ],
    goodToKnow: [
      "Conservation fees are paid per person per day on top of your room.",
      "September to November is the easiest time to see animals and also the hottest.",
    ],
    bestMonths: [5, 6, 7, 8, 9, 10, 11], suggestedNights: [2, 3], interests: ["wildlife", "honeymoon"], photo: "elephant-dusk",
  },
  {
    slug: "nyika", name: "Nyika Plateau", region: "North", lat: -10.58, lng: 33.8,
    summary: "High, rolling grassland with zebra, roan antelope and cold, clear nights.",
    story: [
      "Nyika is Malawi's largest national park and feels like nowhere else in the country. Most of it is open grassland above 2,000 metres, with small forests tucked into the valleys.",
      "You walk, ride or drive among zebra, eland and roan antelope. In the rains the grass fills with wildflowers and orchids.",
    ],
    goodToKnow: [
      "It is a long way north. Give it three nights or save it for another trip.",
      "Nights can drop close to freezing in June and July, so pack warm layers.",
      "The access road needs a 4x4, especially in the rains.",
    ],
    bestMonths: [5, 6, 7, 8, 9, 10], suggestedNights: [2, 4], interests: ["hiking", "wildlife"], photo: "highlands",
  },
  {
    slug: "livingstonia", name: "Livingstonia", region: "North", lat: -10.6, lng: 34.11,
    summary: "A mission town on the escarpment, reached by twenty hairpin bends above the lake.",
    story: [
      "Scottish missionaries settled here in 1894, high enough to escape the malaria that had driven them from two earlier sites by the lake. Their stone buildings are still in use, and the old Stone House holds a small museum.",
      "Manchewe Falls is a short walk away, and on a clear day you look across the lake to Tanzania.",
    ],
    goodToKnow: [
      "The road up from Chitimba is steep, unpaved and slow. A 4x4 is needed, and it may be impassable after heavy rain.",
      "Places to stay are simple eco camps rather than lodges.",
    ],
    bestMonths: [5, 6, 7, 8, 9, 10], suggestedNights: [1, 2], interests: ["culture", "hiking"], photo: "brick-church",
  },
  {
    slug: "nkhata-bay", name: "Nkhata Bay", region: "North", lat: -11.61, lng: 34.3,
    summary: "A lively northern lake town of steep coves, dive boats and budget lodges.",
    story: [
      "Nkhata Bay is the main port on the northern lakeshore. Lodges climb the rocks south of town, so your morning swim starts from the steps rather than a beach.",
      "It is relaxed and sociable, and a natural break on the long drive north.",
    ],
    goodToKnow: [
      "Five to six hours from Lilongwe by road, by way of Mzuzu or the lakeshore.",
      "The sandy beach is at Chikale, a short walk south of town.",
    ],
    bestMonths: [4, 5, 6, 7, 8, 9, 10, 11], suggestedNights: [2, 3], interests: ["lake", "culture"], photo: "lake-boats",
  },
  {
    slug: "mulanje", name: "Mount Mulanje", region: "South", lat: -15.95, lng: 35.55,
    summary: "A granite massif rising to 3,002 metres, with mountain huts and guided routes.",
    story: [
      "Mulanje stands alone above the tea estates of the south-east. Sapitwa, its highest peak at 3,002 metres, is the highest point in Malawi.",
      "Walkers spend one to five days on the high basins, sleeping in huts and swimming in cold pools. If you have less time, the Likhubula pools and Dziwe la Nkhalamba make a good half day.",
    ],
    goodToKnow: [
      "Take a registered guide. Weather closes in quickly, above all in the misty season from May to August.",
      "The driest and safest climbing is from late August to October.",
      "Huts are basic. You carry or hire bedding and bring your own food.",
    ],
    bestMonths: [4, 5, 6, 7, 8, 9, 10], suggestedNights: [2, 4], interests: ["hiking"], photo: "chiradzulu",
  },
  {
    slug: "thyolo", name: "Thyolo tea country", region: "South", lat: -16.07, lng: 35.13,
    summary: "Working tea estates and old planters' houses south of Blantyre.",
    story: [
      "Tea has been grown commercially around Thyolo for more than a century. The Satemwa estate, founded in 1923, opens its fields, factory and old houses to guests.",
      "Days here are slow: a walk through the fields, a tasting, a book on the veranda.",
    ],
    goodToKnow: [
      "Under an hour from Blantyre, and on the way to Mulanje.",
      "The main picking season is during the rains, from about December to April.",
    ],
    bestMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], suggestedNights: [1, 2], interests: ["tea", "honeymoon", "culture"], photo: "tea-hills",
  },
  {
    slug: "zomba", name: "Zomba Plateau", region: "South", lat: -15.34, lng: 35.3,
    summary: "Cool forest walks and long views above Malawi's old capital.",
    story: [
      "Zomba was the capital until 1975, and the town still has its colonial-era buildings and one of the country's liveliest markets. The plateau rises straight behind it.",
      "Up top there are pine and indigenous forest, dams, waterfalls and viewpoints over the plain to Mulanje.",
    ],
    goodToKnow: [
      "Roughly halfway between Liwonde and Blantyre, so it fits easily into a southern trip.",
      "Bring a layer. It is noticeably cooler than the lake.",
    ],
    bestMonths: [4, 5, 6, 7, 8, 9, 10, 11], suggestedNights: [1, 2], interests: ["hiking", "culture"], photo: "highlands",
  },
  {
    slug: "dedza", name: "Dedza and Mua", region: "Central", lat: -14.37, lng: 34.33,
    summary: "UNESCO-listed rock art, a pottery, and the best museum of Malawian culture.",
    story: [
      "The Chongoni hills around Dedza hold 127 rock art sites, together a UNESCO World Heritage Site. Some of the paintings are still tied to Chewa ceremony.",
      "Down the escarpment at Mua, the Kungoni Centre keeps a remarkable collection of Gule Wamkulu masks and trains woodcarvers.",
    ],
    goodToKnow: [
      "On the road from Lilongwe to the lake and the south, so it works as a stop or a night.",
      "Go to the rock art with a guide. The sites are spread out and unmarked.",
    ],
    bestMonths: [4, 5, 6, 7, 8, 9, 10, 11], suggestedNights: [1, 2], interests: ["culture", "hiking"], photo: "village",
  },
  {
    slug: "lilongwe", name: "Lilongwe", region: "Central", lat: -13.96, lng: 33.77,
    summary: "The capital, and where most trips begin.",
    story: [
      "Lilongwe is spread out and green, with the old town and its markets on one side and embassies and offices on the other.",
      "One night is usually enough. The Lilongwe Wildlife Centre and the old town market fill a day if your flight lands early.",
    ],
    goodToKnow: [
      "Kamuzu International Airport (LLW) is about 25 kilometres north of the city.",
      "Withdraw kwacha here before heading out.",
    ],
    bestMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], suggestedNights: [1, 1], interests: ["culture"], photo: "lilongwe-fields",
  },
  {
    slug: "blantyre", name: "Blantyre", region: "South", lat: -15.79, lng: 35.01,
    summary: "The business capital, and the gateway to the southern highlands.",
    story: [
      "Blantyre grew up around a Scottish mission founded in 1876. St Michael and All Angels Church, finished in 1891 from locally made bricks, is still its best-known building.",
      "Use it as a base for Majete, Thyolo and Mulanje, or as the end point of a trip that starts in Lilongwe.",
    ],
    goodToKnow: [
      "Chileka International Airport (BLZ) is about 16 kilometres from the centre.",
      "Four and a half to five hours by road from Lilongwe.",
    ],
    bestMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], suggestedNights: [1, 1], interests: ["culture"], photo: "chiradzulu",
  },
];
