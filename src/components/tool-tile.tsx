"use client";

import { NavLink, useToolHref } from "@/components/nav-link";
import { ToolGlyph } from "@/components/tool-glyph";
import { useCatalog } from "@/components/catalog-provider";

/** Square shortcut used in the Favorites and Recent rows. */
export function ToolTile({ slug }: { slug: string }) {
  const entry = useCatalog().get(slug);
  const href = useToolHref();
  if (!entry) return null;
  return (
    <NavLink
      href={href(slug)}
      className="flex flex-col items-center gap-2 rounded-xl px-1 py-3 text-center text-xs font-medium text-ink transition-colors hover:bg-sunken"
    >
      <ToolGlyph slug={slug} className="size-12" />
      <span className="line-clamp-2">{entry.name}</span>
    </NavLink>
  );
}

/** Rows of tiles for a list of slugs, skipping ones that no longer exist. */
export function ToolTiles({ slugs, empty }: { slugs: string[]; empty: string }) {
  const { get } = useCatalog();
  const known = slugs.filter((s) => get(s));
  if (known.length === 0) return <p className="text-sm text-ink-muted">{empty}</p>;
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
      {known.map((slug) => (
        <li key={slug}>
          <ToolTile slug={slug} />
        </li>
      ))}
    </ul>
  );
}
