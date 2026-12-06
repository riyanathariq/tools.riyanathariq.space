"use client";

import { useEffect } from "react";

import { NavLink, useToolHref } from "@/components/nav-link";
import { ToolGlyph } from "@/components/tool-glyph";
import { useT } from "@/i18n/client";
import type { CatalogEntry } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { resolveSlug } from "@/registry";

/** Keyboard-navigable list of catalogue entries (home search and command palette). */
export function ToolResults({
  idPrefix,
  entries,
  activeIndex,
  onHover,
  onNavigate,
  grouped = true,
}: {
  idPrefix: string;
  entries: CatalogEntry[];
  activeIndex: number;
  onHover: (index: number) => void;
  onNavigate?: () => void;
  grouped?: boolean;
}) {
  const t = useT();
  const href = useToolHref();

  useEffect(() => {
    document.getElementById(`${idPrefix}-${entries[activeIndex]?.slug}`)?.scrollIntoView({ block: "nearest" });
  }, [idPrefix, entries, activeIndex]);

  return (
    <ul role="listbox" aria-label={t("search.results")} className="pb-2">
      {entries.map((entry, i) => {
        const tool = resolveSlug(entry.slug)?.tool;
        const category = tool?.category;
        const showHeader = grouped && category !== resolveSlug(entries[i - 1]?.slug ?? "")?.tool.category;
        const active = i === activeIndex;
        const isPreset = entry.slug !== entry.engine;
        return (
          <li key={entry.slug} role="presentation">
            {showHeader && category ? (
              <p className="px-6 pt-4 pb-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">
                {t(`categories.${category}.name`)}
              </p>
            ) : null}
            <NavLink
              id={`${idPrefix}-${entry.slug}`}
              role="option"
              aria-selected={active}
              href={href(entry.slug)}
              onClick={onNavigate}
              onMouseMove={() => {
                if (!active) onHover(i);
              }}
              className={cn(
                "flex items-center gap-3.5 px-6 py-2.5 outline-offset-[-2px] transition-colors",
                active ? "bg-accent-soft" : "hover:bg-sunken",
              )}
            >
              <ToolGlyph slug={entry.slug} active={active} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold text-ink">{entry.name}</span>
                <span className="block truncate text-[13px] text-ink-muted">{entry.description}</span>
              </span>
              {tool?.cloud ? (
                <span className="rounded-full bg-premium-soft px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-premium-ink uppercase">
                  {t("badge.premium")}
                </span>
              ) : isPreset ? (
                <span className="rounded-full border border-line-strong px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-ink-muted uppercase">
                  {t("search.preset")}
                </span>
              ) : null}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}
