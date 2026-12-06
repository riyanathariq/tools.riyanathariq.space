/** Human-readable size: 512 B, 12.3 KB, 4.56 MB. */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Same rules as the <input accept> attribute: comma-separated MIME types, "type/*" wildcards
 * and ".ext" suffixes. An empty accept list matches everything.
 */
export function matchesAccept(file: { name: string; type: string }, accept: string): boolean {
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** Swaps the extension: ("photo.jpeg", "png") → "photo.png". */
export function renameExtension(name: string, ext: string): string {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  return `${base}.${ext}`;
}

/** Packs blobs into one ZIP. JSZip is loaded on first use so it stays out of page bundles. */
export async function zipBlobs(entries: { name: string; data: Blob | Uint8Array }[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Map<string, number>();
  for (const entry of entries) {
    // Two inputs named the same would otherwise overwrite each other inside the archive.
    const count = used.get(entry.name) ?? 0;
    used.set(entry.name, count + 1);
    const dot = entry.name.lastIndexOf(".");
    const name =
      count === 0
        ? entry.name
        : dot > 0
          ? `${entry.name.slice(0, dot)} (${count})${entry.name.slice(dot)}`
          : `${entry.name} (${count})`;
    zip.file(name, entry.data);
  }
  return zip.generateAsync({ type: "blob" });
}
