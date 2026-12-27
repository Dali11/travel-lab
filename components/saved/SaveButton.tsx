"use client";

import { Heart } from "@/components/ui/Heart";
import { useSite, type SavedId } from "@/components/ui/SiteState";

/** Puts a trip, stay or activity on the visitor's saved list, kept in this browser. */
export function SaveButton({ id, name, onPhoto = false, words = false, className = "" }: { id: SavedId; name: string; onPhoto?: boolean; /** Show the word as well as the heart. */ words?: boolean; className?: string }) {
  const { ready, saved, toggleSaved } = useSite();
  const on = saved.includes(id);
  const look = words ? "btn btn-plain btn-small" : `grid size-10 place-items-center rounded-full ${onPhoto ? "bg-white text-ink shadow-[0_2px_8px_rgb(42_36_26/0.35)]" : "hover:bg-shoal"}`;
  return (
    <button type="button" disabled={!ready} aria-pressed={on} aria-label={words ? undefined : `Save ${name}`} onClick={() => toggleSaved(id)} className={`${look} ${on ? "!text-water" : ""} ${className}`}>
      <Heart filled={on} />{words && (on ? "Saved" : "Save")}
    </button>
  );
}
