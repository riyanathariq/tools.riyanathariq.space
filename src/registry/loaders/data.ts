import type { ToolLoaders } from "@/registry/types";

/** Code for the "data" engines. Client-only: see src/registry/loaders/index.ts. */
const data: ToolLoaders = {
  "json-prettier": () => import("@/tools/data/json-prettier"),
  "json-path": () => import("@/tools/data/json-path"),
  "yaml-json": () => import("@/tools/data/yaml-json"),
};

export default data;
