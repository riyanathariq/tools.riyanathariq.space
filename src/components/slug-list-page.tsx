"use client";

import { ToolTiles } from "@/components/tool-tile";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { favoriteTools, recentTools } from "@/lib/recent-tools";

/** /favorites and /recent: the stored slugs as tiles. */
export function SlugListPage({ list }: { list: "favorites" | "recent" }) {
  const t = useT();
  const store = list === "favorites" ? favoriteTools : recentTools;
  const slugs = store.useSlugs();
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">{t(`${list}.title`)}</h1>
          <p className="mt-2 text-sm text-ink-muted">{t(`${list}.description`)}</p>
        </div>
        {list === "recent" && slugs.length ? (
          <Button type="button" variant="outline" onClick={() => recentTools.clear()}>
            {t("recent.clear")}
          </Button>
        ) : null}
      </div>
      <ToolTiles slugs={slugs} empty={t(`${list}.empty`)} />
    </div>
  );
}
