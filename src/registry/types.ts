import type { ComponentType } from "react";

/** Hubs, in the order the catalogue shows them. A tool lives in one and can be tagged into others. */
export const CATEGORIES = [
  "dev",
  "data",
  "text",
  "image",
  "pdf",
  "design",
  "security",
  "utilities",
  "files",
  "media",
  "business",
  "social",
  "indonesia",
  "cloud",
] as const;

export type Category = (typeof CATEGORIES)[number];

/**
 * What a tool can take in or hand on. File kinds come from magic bytes; text kinds from
 * patterns in pasted text (see src/lib/detect.ts). Used by the home drop zone and "Continue in".
 */
export const INPUT_KINDS = [
  "image",
  "pdf",
  "zip",
  "audio",
  "video",
  "csv",
  "json",
  "har",
  "text",
  "jwt",
  "url",
  "base64",
  "cron",
  "uuid",
  "timestamp",
  "pem",
] as const;

export type InputKind = (typeof INPUT_KINDS)[number];

/** Initial state a preset hands to its engine. Keys are engine-specific. */
export type PresetState = Record<string, unknown>;

export type ToolProps = { preset?: PresetState };

export type ToolComponent = ComponentType<ToolProps>;

export interface PresetMeta {
  /** URL slug, unique across engines and presets, e.g. "jpg-to-png". */
  slug: string;
  state: PresetState;
  tags?: Category[];
}

export interface ToolMeta {
  /** Engine slug, e.g. "image-converter". */
  slug: string;
  /**
   * Primary hub. The tool's text lives in src/i18n/{lang}/tools/<category>.ts and its code loader
   * in src/registry/loaders/<category>.ts.
   */
  category: Category;
  /** Extra hubs the tool also shows up in. */
  tags?: Category[];
  /** Short glyph shown in the tool tile (2–4 characters). */
  icon: string;
  /** Kinds the tool picks up from the handoff slot (home drop zone, "Continue in"). */
  accepts?: InputKind[];
  /** Kinds the tool's result can hand on. */
  produces?: InputKind[];
  /** Engine or preset slugs offered as "Continue in" targets. */
  continueIn?: string[];
  /** Needs the Go API and Google sign-in. */
  cloud?: boolean;
  /** isolated: served with COOP/COEP (cross-origin isolation); links to it do a full page load. */
  route?: { isolated?: boolean };
  presets?: PresetMeta[];
}

/** Engine slug → lazy import of its component module (default export). */
export type ToolLoaders = Record<string, () => Promise<{ default: ToolComponent }>>;
