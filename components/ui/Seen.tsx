"use client";

import { useEffect, useRef, useState } from "react";

/** Marks its contents the first time they are on screen, so CSS can play their entrance. Without the script they simply show. */
export function Seen({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState<boolean | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setSeen(entry.intersectionRatio >= 0.45);
      if (entry.intersectionRatio >= 0.45) observer.disconnect();
    }, { threshold: [0, 0.45] });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} data-seen={seen ?? undefined} className={className}>{children}</div>;
}
