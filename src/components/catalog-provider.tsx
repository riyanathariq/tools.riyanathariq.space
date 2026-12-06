"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { CatalogEntry } from "@/lib/catalog";

type Catalog = { entries: CatalogEntry[]; get: (slug: string) => CatalogEntry | undefined };

const CatalogContext = createContext<Catalog>({ entries: [], get: () => undefined });

/** Names and descriptions of every engine and preset in the current language. */
export function CatalogProvider({ entries, children }: { entries: CatalogEntry[]; children: ReactNode }) {
  const value = useMemo(() => {
    const bySlug = new Map(entries.map((e) => [e.slug, e]));
    return { entries, get: (slug: string) => bySlug.get(slug) };
  }, [entries]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): Catalog {
  return useContext(CatalogContext);
}
