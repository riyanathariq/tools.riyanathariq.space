/** Nested UI strings. Arrays are for ordered lists (bullets, samples), never for plurals. */
export interface Messages {
  [key: string]: string | string[] | Messages;
}

/** Same keys as T with every string widened: the Indonesian file must mirror the English one. */
export type Shape<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends readonly string[]
      ? string[]
      : Shape<T[K]>;
};

export interface ToolText {
  name: string;
  /** One sentence for cards, search results and the meta description. */
  description: string;
  /** Longer help shown behind the (i) button. */
  info: string;
  keywords: string[];
  /** Strings the tool component reads with useT(<engine slug>). */
  ui: Messages;
}

export interface PresetText {
  name: string;
  description: string;
  keywords?: string[];
}

/** One file per category and language: src/i18n/{lang}/tools/<category>.ts. */
export interface CategoryDict {
  tools: Record<string, ToolText>;
  presets: Record<string, PresetText>;
}
