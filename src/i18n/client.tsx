"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { Locale } from "@/i18n/config";
import { interpolate, lookup } from "@/i18n/format";
import type { Messages } from "@/i18n/types";

/** Namespace → messages. "common" is always there; a tool page adds its engine slug. */
type Namespaces = Record<string, Messages>;

const LangContext = createContext<Locale>("en");
const MessagesContext = createContext<Namespaces>({});

export function I18nProvider({
  lang,
  messages,
  children,
}: {
  lang: Locale;
  messages: Namespaces;
  children: ReactNode;
}) {
  return (
    <LangContext.Provider value={lang}>
      <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>
    </LangContext.Provider>
  );
}

/** Adds namespaces for a subtree, e.g. the strings of the tool rendered on a tool page. */
export function MessagesScope({ messages, children }: { messages: Namespaces; children: ReactNode }) {
  const parent = useContext(MessagesContext);
  const merged = useMemo(() => ({ ...parent, ...messages }), [parent, messages]);
  return <MessagesContext.Provider value={merged}>{children}</MessagesContext.Provider>;
}

export function useLang(): Locale {
  return useContext(LangContext);
}

export type Translate = ((key: string, vars?: Record<string, string | number>) => string) & {
  /** String arrays (bullet lists, samples). */
  list: (key: string) => string[];
};

function missing(ns: string, key: string): string {
  if (process.env.NODE_ENV !== "production") {
    // console.error so the smoke test (no console errors) catches untranslated keys.
    console.error(`[i18n] missing "${ns}:${key}"`);
  }
  return key;
}

/**
 * Translator for one namespace: "common" or an engine slug.
 * t("tabs.encode"), t("bytes", { n: 3 }) with "{n} bytes" in the dictionary, t.list("notes").
 */
export function useT(ns: string = "common"): Translate {
  const all = useContext(MessagesContext);
  const messages = all[ns];
  return useMemo(() => {
    const translate = (key: string, vars?: Record<string, string | number>) => {
      const value = lookup(messages, key);
      return typeof value === "string" ? interpolate(value, vars) : missing(ns, key);
    };
    const list = (key: string) => {
      const value = lookup(messages, key);
      if (Array.isArray(value)) return value;
      missing(ns, key);
      return [];
    };
    return Object.assign(translate, { list });
  }, [messages, ns]);
}
