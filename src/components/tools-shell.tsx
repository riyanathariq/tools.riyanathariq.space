"use client";

import { ArrowLeft, Crown, History, LayoutGrid, Search, Settings2, Star } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { AuthButton } from "@/components/auth-button";
import { useCatalog } from "@/components/catalog-provider";
import { CommandPalette } from "@/components/command-palette";
import { LanguageSwitcher } from "@/components/language-switcher";
import { NavLink } from "@/components/nav-link";
import { RecentTabs } from "@/components/recent-tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { VisitorBeacon } from "@/components/visitor-beacon";
import { useLang, useT } from "@/i18n/client";
import { useSearchShortcut } from "@/lib/platform";
import { recentTools } from "@/lib/recent-tools";
import { cn } from "@/lib/utils";
import { resolveSlug } from "@/registry";

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

function RailItem({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <NavLink
      href={href}
      aria-label={label}
      title={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex size-12 items-center justify-center rounded-xl transition-colors",
        active ? "bg-accent-soft text-accent-ink" : "text-ink-muted hover:bg-sunken hover:text-ink",
      )}
    >
      {children}
    </NavLink>
  );
}

export function ToolsShell({ children }: { children: ReactNode }) {
  const t = useT();
  const lang = useLang();
  const catalog = useCatalog();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const shortcut = useSearchShortcut();
  const pathname = usePathname() ?? `/${lang}`;
  const [, , section, param] = pathname.split("/");
  const activeSlug = section === "t" ? param : undefined;
  const hit = activeSlug ? resolveSlug(activeSlug) : undefined;
  const entry = activeSlug ? catalog.get(activeSlug) : undefined;
  const home = `/${lang}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (e.key === "/" && !isTyping(e.target) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (activeSlug && hit) recentTools.push(activeSlug);
  }, [activeSlug, hit]);

  return (
    <div className="relative flex min-h-dvh bg-surface text-ink">
      <VisitorBeacon />

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[76px] flex-col items-center gap-2 border-r border-line bg-raised py-5 lg:flex">
        <NavLink
          href={home}
          aria-label={t("nav.homeLabel")}
          className="mb-3 inline-flex size-11 items-center justify-center rounded-[14px] bg-ink font-mono text-[15px] font-semibold text-surface"
        >
          tl
        </NavLink>
        <RailItem href={home} label={t("nav.allTools")} active={pathname === home}>
          <LayoutGrid className="size-5" />
        </RailItem>
        <button
          type="button"
          aria-label={t("nav.searchTools")}
          title={t("nav.searchShortcut", { shortcut })}
          onClick={() => setPaletteOpen(true)}
          className="inline-flex size-12 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-sunken hover:text-ink"
        >
          <Search className="size-5" />
        </button>
        <RailItem href={`${home}/favorites`} label={t("nav.favorites")} active={section === "favorites"}>
          <Star className="size-5" />
        </RailItem>
        <RailItem href={`${home}/recent`} label={t("nav.recent")} active={section === "recent"}>
          <History className="size-5" />
        </RailItem>
        <RailItem href={`${home}/c/cloud`} label={t("nav.premium")} active={section === "c" && param === "cloud"}>
          <Crown className="size-5" />
        </RailItem>
        <div className="mt-auto flex flex-col items-center gap-2">
          <ThemeToggle />
          <RailItem href={`${home}/settings`} label={t("nav.settings")} active={section === "settings"}>
            <Settings2 className="size-5" />
          </RailItem>
        </div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col lg:pl-[76px]">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-xl">
          <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-4">
            <NavLink
              href={home}
              aria-label={t("nav.homeLabel")}
              className={cn(
                "size-10 shrink-0 items-center justify-center rounded-xl bg-ink font-mono text-sm font-semibold text-surface lg:hidden",
                hit ? "hidden sm:inline-flex" : "inline-flex",
              )}
            >
              tl
            </NavLink>

            {hit && entry ? (
              <>
                <NavLink
                  href={home}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-accent bg-accent-soft px-2.5 py-1.5 font-mono text-[11px] text-accent-ink transition hover:bg-accent-soft/70 sm:px-3 sm:text-xs"
                >
                  <ArrowLeft className="size-3.5" />
                  <span className="hidden sm:inline">{t("nav.allTools")}</span>
                  <span className="sm:hidden">{t("nav.catalog")}</span>
                </NavLink>
                <p className="min-w-0 flex-1 truncate font-mono text-[11px] text-ink-faint sm:text-xs">
                  <NavLink href={`${home}/c/${hit.tool.category}`} className="text-ink-muted hover:text-ink">
                    {t(`categories.${hit.tool.category}.name`)}
                  </NavLink>
                  <span className="mx-1.5" aria-hidden="true">
                    ›
                  </span>
                  <span className="text-ink">{entry.name}</span>
                </p>
                <span
                  className={cn(
                    "hidden shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase md:inline-flex",
                    hit.tool.cloud ? "bg-premium-soft text-premium-ink" : "bg-accent-soft text-accent-ink",
                  )}
                >
                  {hit.tool.cloud ? t("badge.premium") : t("badge.local")}
                </span>
              </>
            ) : (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {t("site.name")}
                  <span className="ml-2 hidden font-normal text-ink-faint sm:inline">· {t("nav.catalog").toLowerCase()}</span>
                </p>
              </div>
            )}

            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label={t("nav.searchTools")}
                className="inline-flex size-9 items-center justify-center gap-2 rounded-xl border border-line-strong text-sm text-ink-muted transition-colors hover:bg-sunken hover:text-ink sm:w-auto sm:px-3"
              >
                <Search className="size-4" />
                <span className="hidden sm:inline">{t("nav.search")}</span>
                <kbd className="hidden rounded-md bg-sunken px-1.5 py-0.5 font-mono text-[11px] sm:inline">{shortcut}</kbd>
              </button>
              <LanguageSwitcher />
              <NavLink
                href={`${home}/settings`}
                aria-label={t("nav.settings")}
                title={t("nav.settings")}
                className="inline-flex size-9 items-center justify-center rounded-xl text-ink-muted hover:bg-sunken hover:text-ink lg:hidden"
              >
                <Settings2 className="size-5" />
              </NavLink>
              <AuthButton />
            </div>
          </div>
          {hit ? <RecentTabs activeSlug={activeSlug} /> : null}
        </header>

        <main className="flex-1 px-4 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
