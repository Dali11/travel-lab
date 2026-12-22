export type PhotoId =
  | "lake-sailboats" | "lake-umbrella" | "lake-island" | "lake-rocks" | "lake-fisher" | "lake-boats"
  | "lake-shore" | "palm-sunset" | "chiradzulu" | "highlands" | "lilongwe-fields" | "village"
  | "brick-church" | "nkhotakota" | "cichlid" | "hippos" | "hippo-egret" | "elephants"
  | "elephants-river" | "elephant-dusk" | "tea-hills"
  | "zebra" | "impalas" | "lake-paddle" | "forest-path";

export type Interest = "lake" | "wildlife" | "hiking" | "culture" | "tea" | "honeymoon" | "family";

export type Region = "North" | "Central" | "South";

export type Destination = {
  slug: string;
  name: string;
  region: Region;
  /** One line for cards and the map. */
  summary: string;
  story: string[];
  /** Things a traveller needs to know before choosing it. */
  goodToKnow: string[];
  /** Months (1-12) that suit it best. */
  bestMonths: number[];
  suggestedNights: [number, number];
  interests: Interest[];
  photo: PhotoId;
  lat: number;
  lng: number;
};

export type Rate = {
  /** USD per adult sharing, per night, December to June. */
  low: number;
  /** USD per adult sharing, per night, July to November. */
  high: number;
};

export type Stay = {
  slug: string;
  name: string;
  destination: string;
  kind: "Lodge" | "Camp" | "Island camp" | "Hotel" | "Guesthouse";
  summary: string;
  features: string[];
  /** Null when no published guide rate was found: priced in the quote. */
  rate: Rate | null;
  /** What the rate covers, when known. */
  covers: string | null;
  rooms: number | null;
  /** The surroundings, never the property itself. Shown until imageUrl is set. */
  photo: PhotoId;
  /** A picture of the property itself, set by the operator in the admin area. */
  imageUrl?: string | null;
};

export type Activity = {
  slug: string;
  name: string;
  destinations: string[];
  interests: Interest[];
  hours: number;
  summary: string;
  detail: string;
  /** USD per person. Null when it is priced in the quote. */
  price: number | null;
  photo: PhotoId;
};

export type Gateway = "lilongwe" | "blantyre";

export type Stop = {
  destination: string;
  nights: number;
  stay: string | null;
  activities: string[];
};

export type Trip = {
  slug: string;
  name: string;
  summary: string;
  pitch: string;
  photo: PhotoId;
  interests: Interest[];
  start: Gateway;
  end: Gateway;
  stops: Stop[];
  /** One entry per stop, describing what those days hold. */
  notes: string[];
};

/** A trip being put together by a visitor. Kept in the browser until sent. */
export type Draft = {
  startDate: string;
  adults: number;
  children: number;
  start: Gateway;
  end: Gateway;
  stops: Stop[];
  /** Slug of the ready-made trip this began from, if any. */
  from: string | null;
};

/** Operator-controlled numbers. Defaults live in ./settings. */
export type Rates = {
  transferPerHour: number;
  likomaFlight: number;
  likomaBoat: number;
  childShare: number;
  mwkPerUsd: number;
  eurPerUsd: number;
  gbpPerUsd: number;
  zarPerUsd: number;
};

export type Catalog = {
  destinations: Destination[];
  stays: Stay[];
  activities: Activity[];
  trips: Trip[];
  rates: Rates;
};
