/** One searchable row: an engine or one of its presets, with text in the current language. */
export interface CatalogEntry {
  slug: string;
  /** Engine slug; equals `slug` for engines. */
  engine: string;
  name: string;
  description: string;
  /** Lowercased names, keywords and slugs in both languages. */
  search: string;
}

/**
 * Entries whose text contains every word of the query. Name matches rank first, then engines
 * before presets; ties keep catalogue order. An empty query returns engines only, because the
 * catalogue shows engines and lets presets surface through search.
 */
export function searchCatalog(entries: CatalogEntry[], query: string): CatalogEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return entries.filter((e) => e.slug === e.engine);
  const q = words.join(" ");
  const scored = entries.flatMap((entry, index) => {
    if (!words.every((w) => entry.search.includes(w))) return [];
    const name = entry.name.toLowerCase();
    const nameScore = name.startsWith(q) ? 0 : name.includes(q) ? 1 : 2;
    const presetScore = entry.slug === entry.engine ? 0 : 1;
    return [{ entry, score: nameScore * 2 + presetScore, index }];
  });
  scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.map((s) => s.entry);
}
