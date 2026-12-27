import { useId } from "react";
import { LAKES_PATH, LAND_PATH } from "@/lib/catalog/geo";

/**
 * Malawi and its neighbours from satellite pictures, in the units of lib/catalog/geo.
 * The bounds are those of scripts/make-terrain.py: 22 to 46 east and 21 to 4 south
 * around the outside, 32 to 37 east and 18 to 9 south for the sharper middle.
 */
export function SatelliteGround() {
  const id = useId();
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-1013" y="-520" width="2337" height="1700">
        <rect x="-1013" y="-520" width="2337" height="1700" fill="#fff" /><path d={LAND_PATH} /><path d={LAKES_PATH} />
      </mask>
      <image href="/flight/around.webp" x="-1012.5" y="-520" width="2336.6" height="1700" preserveAspectRatio="none" />
      <image href="/flight/malawi-small.webp" x="-38.9" y="-20" width="486.8" height="900" preserveAspectRatio="none" />
      <rect x="-1013" y="-520" width="2337" height="1700" fill="#0c2b3e" fillOpacity="0.5" mask={`url(#${id})`} />
      <path d={LAND_PATH} fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
    </>
  );
}
