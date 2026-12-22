import { MONTHS } from "@/lib/dates";

export function Months({ best }: { best: number[] }) {
  return (
    <ol className="grid grid-cols-6 gap-1 sm:grid-cols-12" aria-label="Best months to visit">
      {MONTHS.map((name, i) => {
        const good = best.includes(i + 1);
        return (
          <li key={name} className={`rounded-[4px] py-2 text-center text-[0.9rem] ${good ? "bg-water font-semibold text-white" : "bg-shoal text-slate"}`}>
            {name}<span className="sr-only">{good ? ": good" : ": less good"}</span>
          </li>
        );
      })}
    </ol>
  );
}
