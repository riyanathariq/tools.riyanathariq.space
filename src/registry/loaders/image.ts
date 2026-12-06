import type { ToolLoaders } from "@/registry/types";

/** Code for the "image" engines. Client-only: see src/registry/loaders/index.ts. */
const image: ToolLoaders = {
  "image-converter": () => import("@/tools/image/image-converter"),
  "ascii-art": () => import("@/tools/image/ascii-art"),
};

export default image;
