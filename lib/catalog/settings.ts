import type { Rates } from "./types";

/**
 * Starting values for the numbers behind an estimate. The operator can change
 * all of them under Admin > Settings; nothing here is a supplier price.
 */
export const defaultRates: Rates = {
  transferPerHour: 45, // USD per vehicle, per hour of driving, with driver and fuel
  likomaFlight: 320, // USD per person, one way
  likomaBoat: 40, // USD per person, one way, from Nkhata Bay
  childShare: 0.5, // share of the adult price for children under 12
  mwkPerUsd: 1734, // official rate, 21 December 2026
  // From European Central Bank reference rates, 16 December 2026.
  eurPerUsd: 0.934,
  gbpPerUsd: 0.784,
  zarPerUsd: 17.67,
};
