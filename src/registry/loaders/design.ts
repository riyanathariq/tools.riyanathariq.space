import type { ToolLoaders } from "@/registry/types";

/** Code for the "design" engines. Client-only: see src/registry/loaders/index.ts. */
const design: ToolLoaders = {
  "color-picker": () => import("@/tools/design/color-picker"),
  "svg-converter": () => import("@/tools/design/svg-converter"),
};

export default design;
