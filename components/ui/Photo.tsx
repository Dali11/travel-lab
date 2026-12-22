import Image from "next/image";
import { photos, photoSrc } from "@/lib/catalog/photos";
import type { PhotoId } from "@/lib/catalog/types";

/** Fills its parent, which sets the size. */
export function Photo({ id, sizes, priority = false, className = "", decorative = false }: { id: PhotoId; sizes: string; priority?: boolean; className?: string; decorative?: boolean }) {
  return <Image src={photoSrc(id)} alt={decorative ? "" : photos[id].alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}

/** Says so when a large picture was not taken in Malawi. */
export function PhotoNote({ id }: { id: PhotoId }) {
  if (photos[id].inMalawi) return null;
  return <p className="hint mt-2">Illustrative photo, not taken in Malawi.</p>;
}
