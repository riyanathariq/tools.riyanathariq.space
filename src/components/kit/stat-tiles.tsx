import { cn } from "@/lib/utils";

export interface StatTile {
  label: string;
  value: string;
  /** good = smaller/better (green), bad = worse (red). */
  tone?: "good" | "bad";
  hint?: string;
}

/** Row of small figures above a result: original size, result size, change, dimensions… */
export function StatTiles({ items, className }: { items: StatTile[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <dl className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4", className)}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0 rounded-xl border border-line bg-raised px-3 py-2.5">
          <dt className="truncate font-mono text-[11px] font-medium tracking-[0.1em] text-ink-muted uppercase">
            {item.label}
          </dt>
          <dd
            className={cn(
              "mt-0.5 truncate font-mono text-base font-semibold",
              item.tone === "good" ? "text-success" : item.tone === "bad" ? "text-danger-ink" : "text-ink",
            )}
            title={item.hint}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
