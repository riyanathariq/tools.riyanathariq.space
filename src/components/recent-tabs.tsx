"use client";

import { X } from "lucide-react";

import { useCatalog } from "@/components/catalog-provider";
import { NavLink, useNavigate, useToolHref } from "@/components/nav-link";
import { ToolGlyph } from "@/components/tool-glyph";
import { useLang, useT } from "@/i18n/client";
import { recentTools } from "@/lib/recent-tools";
import { cn } from "@/lib/utils";

const MAX_TABS = 6;

/** Browser-style tabs for the tools opened lately; closing the active one moves to the next. */
export function RecentTabs({ activeSlug }: { activeSlug?: string }) {
  const t = useT();
  const lang = useLang();
  const catalog = useCatalog();
  const href = useToolHref();
  const navigate = useNavigate();
  const tabs = recentTools
    .useSlugs()
    .flatMap((slug) => {
      const entry = catalog.get(slug);
      return entry ? [entry] : [];
    })
    .slice(0, MAX_TABS);

  if (tabs.length === 0) return null;

  return (
    <nav aria-label={t("nav.openTools")} className="no-scrollbar flex gap-1 overflow-x-auto px-3 pt-2 sm:px-4">
      {tabs.map((tab) => {
        const active = tab.slug === activeSlug;
        return (
          <div
            key={tab.slug}
            className={cn(
              "flex shrink-0 items-center rounded-t-xl border border-b-0",
              active ? "border-line bg-raised text-ink" : "border-transparent text-ink-muted hover:bg-sunken hover:text-ink",
            )}
          >
            <NavLink
              href={href(tab.slug)}
              aria-current={active ? "page" : undefined}
              className="flex items-center gap-2 py-2 pr-1 pl-2.5 text-sm font-medium whitespace-nowrap"
            >
              <ToolGlyph slug={tab.slug} className="size-6 rounded-lg text-[10px]" />
              {tab.name}
            </NavLink>
            <button
              type="button"
              aria-label={t("nav.closeTab", { name: tab.name })}
              className="mr-1.5 inline-flex size-6 items-center justify-center rounded-md text-ink-faint hover:bg-sunken hover:text-ink"
              onClick={() => {
                recentTools.remove(tab.slug);
                if (active) {
                  const next = tabs.find((x) => x.slug !== tab.slug);
                  navigate(next ? href(next.slug) : `/${lang}`);
                }
              }}
            >
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </nav>
  );
}
