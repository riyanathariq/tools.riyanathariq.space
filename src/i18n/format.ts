import type { Messages } from "@/i18n/types";

/** Reads "a.b.c" from nested messages. */
export function lookup(messages: Messages | undefined, key: string): Messages[string] | undefined {
  let node: Messages[string] | undefined = messages;
  for (const part of key.split(".")) {
    if (!node || typeof node === "string" || Array.isArray(node)) return undefined;
    node = node[part];
  }
  return node;
}

/** Replaces {name} placeholders. Unknown placeholders stay visible so they get noticed. */
export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
