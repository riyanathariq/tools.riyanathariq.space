import { useMemo, useSyncExternalStore } from "react";

/** Every key this app writes to localStorage starts with this, so Settings can clear them all. */
export const STORAGE_PREFIX = "tl-";

/** A list of slugs in localStorage, shared across tabs, readable as a React hook. */
export function createSlugStore(key: string, max: number) {
  const storageKey = STORAGE_PREFIX + key;
  const listeners = new Set<() => void>();

  const read = (): string => {
    try {
      return localStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  };

  const parse = (raw: string) => raw.split(",").filter(Boolean);

  const write = (slugs: string[]) => {
    try {
      if (slugs.length) localStorage.setItem(storageKey, slugs.join(","));
      else localStorage.removeItem(storageKey);
    } catch {
      /* storage unavailable: the list lasts for this visit only */
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey || e.key === null) cb();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    /** Moves the slug to the front. */
    push(slug: string) {
      const current = parse(read());
      if (current[0] === slug && current.length <= max) return;
      write([slug, ...current.filter((s) => s !== slug)].slice(0, max));
    },
    remove(slug: string) {
      write(parse(read()).filter((s) => s !== slug));
    },
    toggle(slug: string) {
      const current = parse(read());
      if (current.includes(slug)) write(current.filter((s) => s !== slug));
      else write([slug, ...current].slice(0, max));
    },
    clear() {
      write([]);
    },
    /** Newest first. Empty on the server and before hydration. */
    useSlugs(): string[] {
      const raw = useSyncExternalStore(subscribe, read, () => "");
      return useMemo(() => parse(raw), [raw]);
    },
    /** Notifies hooks after storage was changed elsewhere (e.g. Settings cleared it). */
    refresh() {
      listeners.forEach((l) => l());
    },
  };
}

/** Removes every key this app stored, then tells open hooks to re-read. */
export function clearLocalData(stores: { refresh: () => void }[]): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(STORAGE_PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    /* storage unavailable: nothing to clear */
  }
  stores.forEach((s) => s.refresh());
}
