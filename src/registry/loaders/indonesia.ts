import type { ToolLoaders } from "@/registry/types";

/** Code for the "indonesia" engines. Client-only: see src/registry/loaders/index.ts. */
const indonesia: ToolLoaders = {
  "wilayah-explorer": () => import("@/tools/indonesia/wilayah-explorer"),
  "wilayah-lookup": () => import("@/tools/indonesia/wilayah-lookup"),
  "wilayah-api": () => import("@/tools/indonesia/wilayah-api"),
};

export default indonesia;
