"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState, type KeyboardEvent } from "react";

import { useCatalog } from "@/components/catalog-provider";
import { NavLink, useNavigate, useToolHref } from "@/components/nav-link";
import { ToolResults } from "@/components/tool-results";
import { ToolTiles } from "@/components/tool-tile";
import { UniversalDrop } from "@/components/universal-drop";
import { useLang, useT } from "@/i18n/client";
import { searchCatalog } from "@/lib/catalog";
import { favoriteTools, recentTools } from "@/lib/recent-tools";
import { CATEGORIES, toolsInCategory } from "@/registry";

const HOME_ROW = 6;

function SectionTitle({ children, href, more }: { children: string; href?: string; more?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">{children}</h2>
      {href && more ? (
        <NavLink href={href} className="text-xs font-medium text-accent-ink hover:underline">
          {more}
        </NavLink>
      ) : null}
    </div>
  );
}

export function HomePageClient() {
  const t = useT();
  const lang = useLang();
  const { entries } = useCatalog();
  const href = useToolHref();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = useMemo(() => (query.trim() ? searchCatalog(entries, query) : []), [entries, query]);
  const index = Math.min(active, Math.max(results.length - 1, 0));
  const favorites = favoriteTools.useSlugs();
  const recent = recentTools.useSlugs();
  const engineCount = entries.filter((e) => e.slug === e.engine).length;
  const hubs = CATEGORIES.map((c) => ({ id: c, count: toolsInCategory(c).length })).filter((h) => h.count > 0);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(Math.min(index + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(index - 1, 0));
    } else if (e.key === "Enter" && results[index]) {
      e.preventDefault();
      navigate(href(results[index].slug));
    } else if (e.key === "Escape") {
      setQuery("");
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent-ink uppercase">{t("home.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t("home.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">{t("home.intro")}</p>
        <p className="mt-2 font-mono text-xs text-ink-muted">
          {t("home.count", { count: engineCount })} · {t("site.privacy")}
        </p>
      </div>

      <UniversalDrop />

      <section aria-label={t("nav.searchTools")} className="overflow-hidden rounded-3xl border border-line bg-raised shadow-pop">
        <div className="flex h-16 items-center gap-3.5 px-5 sm:px-6">
          <Search className="size-5 shrink-0 text-accent" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={t("search.placeholder")}
            aria-label={t("nav.searchTools")}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-lg font-medium text-ink outline-none placeholder:text-ink-faint"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-lg p-1.5 text-ink-faint hover:bg-sunken hover:text-ink"
              aria-label={t("search.clear")}
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
        {query.trim() ? (
          <div className="max-h-[60vh] overflow-y-auto border-t border-line">
            {results.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-ink-muted">{t("search.noMatch", { query })}</p>
            ) : (
              <ToolResults idPrefix="home" entries={results} activeIndex={index} onHover={setActive} grouped={false} />
            )}
          </div>
        ) : null}
      </section>

      <section>
        <SectionTitle href={`/${lang}/favorites`} more={favorites.length > HOME_ROW ? t("home.seeAll") : undefined}>
          {t("favorites.title")}
        </SectionTitle>
        <ToolTiles slugs={favorites.slice(0, HOME_ROW)} empty={t("home.favoritesEmpty")} />
      </section>

      <section>
        <SectionTitle href={`/${lang}/recent`} more={recent.length > HOME_ROW ? t("home.seeAll") : undefined}>
          {t("recent.title")}
        </SectionTitle>
        <ToolTiles slugs={recent.slice(0, HOME_ROW)} empty={t("home.recentEmpty")} />
      </section>

      <section>
        <SectionTitle>{t("home.hubs")}</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hubs.map((hub) => (
            <li key={hub.id}>
              <NavLink
                href={`/${lang}/c/${hub.id}`}
                className="flex h-full flex-col gap-1 rounded-2xl border border-line bg-raised p-4 transition-colors hover:border-accent hover:bg-accent-soft"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-base font-semibold text-ink">{t(`categories.${hub.id}.name`)}</span>
                  <span className="font-mono text-xs text-ink-muted">{t("home.hubCount", { count: hub.count })}</span>
                </span>
                <span className="text-sm text-ink-muted">{t(`categories.${hub.id}.description`)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
