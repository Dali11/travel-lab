import type { PhotoId } from "./types";

/**
 * Every photograph on the site. All are from Pexels, whose licence allows free
 * commercial use without attribution; credits are shown on /about anyway.
 *
 * `inMalawi` is false where the picture shows the right animal or crop but was
 * not taken in Malawi, or its location is not stated. Those are labelled as
 * illustrations wherever they appear large.
 */
export const photos: Record<PhotoId, { alt: string; inMalawi: boolean; pexelsId: number }> = {
  "lake-sailboats": { alt: "Two small sailing boats pulled up on a sandy Lake Malawi beach, hills across the water", inMalawi: true, pexelsId: 34504509 },
  "lake-umbrella": { alt: "A pink umbrella on an empty Lake Malawi beach", inMalawi: true, pexelsId: 34504470 },
  "lake-island": { alt: "A small green island seen from a rocky shore", inMalawi: true, pexelsId: 21364266 },
  "lake-rocks": { alt: "Dark boulders in clear shallows at the edge of a lake", inMalawi: true, pexelsId: 21364265 },
  "lake-fisher": { alt: "A fisherman steering a wooden boat on Lake Malawi", inMalawi: true, pexelsId: 36018010 },
  "lake-boats": { alt: "Wooden boats moored in calm shallow water", inMalawi: true, pexelsId: 6509194 },
  "lake-shore": { alt: "Ducks walking along a lakeshore beach beside fishing boats in a Malawian village", inMalawi: true, pexelsId: 36018012 },
  "palm-sunset": { alt: "Sunset behind a palm on the water in southern Malawi", inMalawi: true, pexelsId: 29300596 },
  chiradzulu: { alt: "Chiradzulu Mountain in the Shire Highlands, seen from the air", inMalawi: true, pexelsId: 8026005 },
  highlands: { alt: "A dirt track crossing open green highland in Malawi", inMalawi: true, pexelsId: 29698260 },
  "lilongwe-fields": { alt: "Vegetable plots on the edge of Lilongwe, seen from the air", inMalawi: true, pexelsId: 33516339 },
  village: { alt: "A small village of brick houses among dry-season trees in Malawi", inMalawi: true, pexelsId: 36884505 },
  "brick-church": { alt: "A red-brick church with a tiled roof in Malawi", inMalawi: true, pexelsId: 29306403 },
  nkhotakota: { alt: "People gathering outside a lakeside church in Nkhotakota", inMalawi: true, pexelsId: 18321653 },
  cichlid: { alt: "A yellow and black striped cichlid", inMalawi: false, pexelsId: 31807540 },
  hippos: { alt: "Three hippos surfacing in a river", inMalawi: false, pexelsId: 5504244 },
  "hippo-egret": { alt: "A hippo half submerged with an egret standing on its back", inMalawi: false, pexelsId: 39470590 },
  elephants: { alt: "A line of elephants drinking at a river", inMalawi: false, pexelsId: 7235409 },
  "elephants-river": { alt: "An elephant family standing in a shallow river", inMalawi: false, pexelsId: 16630287 },
  "elephant-dusk": { alt: "An elephant on a ridge at dusk", inMalawi: false, pexelsId: 12563366 },
  zebra: { alt: "A zebra calling on a grassy ridge", inMalawi: false, pexelsId: 1916645 },
  impalas: { alt: "Impalas grazing on a green hillside", inMalawi: false, pexelsId: 26921811 },
  "lake-paddle": { alt: "Three people paddling a wooden boat across turquoise water", inMalawi: false, pexelsId: 32806077 },
  "forest-path": { alt: "A path through tall trees in mist", inMalawi: false, pexelsId: 29579818 },
  "tea-hills": { alt: "Rows of tea covering low green hills", inMalawi: false, pexelsId: 11669665 },
};

export const photoSrc = (id: PhotoId) => `/photos/${id}.jpg`;
