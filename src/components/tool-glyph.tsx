import { cn } from "@/lib/utils";
import { getTool, resolveSlug } from "@/registry";

/** Short mono glyph from the registry's `icon` (presets use their engine's). */
export function ToolGlyph({
  slug,
  active,
  className,
}: {
  slug: string;
  active?: boolean;
  className?: string;
}) {
  const tool = resolveSlug(slug)?.tool ?? getTool(slug);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-[13px] font-medium",
        active
          ? "bg-accent text-on-accent"
          : tool?.cloud
            ? "bg-premium-soft text-premium-ink"
            : "bg-accent-soft text-accent-ink",
        className,
      )}
    >
      {tool?.icon ?? slug.slice(0, 2)}
    </span>
  );
}
