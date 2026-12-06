import type { ToolLoaders } from "@/registry/types";

/** Code for the "text" engines. Client-only: see src/registry/loaders/index.ts. */
const text: ToolLoaders = {
  "text-diff": () => import("@/tools/text/text-diff"),
  "text-case": () => import("@/tools/text/text-case"),
  "text-toolkit": () => import("@/tools/text/text-toolkit"),
  "lorem-ipsum": () => import("@/tools/text/lorem-ipsum"),
  "markdown-preview": () => import("@/tools/text/markdown-preview"),
};

export default text;
