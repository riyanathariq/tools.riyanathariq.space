"use client";

import { usePathname } from "next/navigation";

import { useCatalog } from "@/components/catalog-provider";
import { NavLink, useToolHref } from "@/components/nav-link";
import { useT } from "@/i18n/client";
import { setHandoff, type HandoffItem } from "@/lib/handoff";
import { cn } from "@/lib/utils";
import { getTool } from "@/registry";

/**
 * Chips for an engine's presets. Each chip is a link, so the URL (and the page title) follow the
 * chosen preset. `carry` hands the current input to the preset page so switching keeps the file.
 */
export function PresetChips({
  engine,
  carry,
  className,
}: {
  engine: string;
  carry?: () => HandoffItem | null;
  className?: string;
}) {
  const t = useT();
  const catalog = useCatalog();
  const href = useToolHref();
  const pathname = usePathname();
  const presets = getTool(engine)?.presets ?? [];
  if (presets.length === 0) return null;
  const current = pathname?.split("/")[3];
  const chips = [{ slug: engine, label: t("kit.presets.default") }].concat(
    presets.map((p) => ({ slug: p.slug, label: catalog.get(p.slug)?.name ?? p.slug })),
  );

  return (
    <nav aria-label={t("kit.presets.label")} className={cn("no-scrollbar flex gap-2 overflow-x-auto", className)}>
      {chips.map((chip) => {
        const active = chip.slug === current;
        return (
          <NavLink
            key={chip.slug}
            href={href(chip.slug)}
            scroll={false}
            aria-current={active ? "page" : undefined}
            onClick={() => {
              const item = carry?.();
              if (item && !active) setHandoff(item);
            }}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center rounded-full border px-3 text-xs transition-colors",
              active
                ? "border-accent bg-accent-soft font-semibold text-accent-ink"
                : "border-line-strong text-ink-muted hover:bg-sunken hover:text-ink",
            )}
          >
            {chip.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
