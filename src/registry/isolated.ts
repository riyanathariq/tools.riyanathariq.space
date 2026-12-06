/**
 * Slugs (engines and their presets) whose ToolMeta has route.isolated. The proxy reads this
 * list instead of the registry so it does not bundle every tool loader; a registry test
 * fails when the two drift apart.
 */
export const ISOLATED_SLUGS: readonly string[] = [];
