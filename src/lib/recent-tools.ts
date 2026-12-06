import { createSlugStore } from "@/lib/slug-store";

/** Tool slugs opened lately; drives the recent tabs, the home "Recent" row and /recent. */
export const recentTools = createSlugStore("recent", 12);

/** Starred tool slugs (engines or presets). */
export const favoriteTools = createSlugStore("favorites", 200);
