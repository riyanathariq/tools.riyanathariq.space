import type { ToolLoaders } from "@/registry/types";

/** Code for the "utilities" engines. Client-only: see src/registry/loaders/index.ts. */
const utilities: ToolLoaders = {
  "datetime": () => import("@/tools/utilities/datetime"),
  "timezone-planner": () => import("@/tools/utilities/timezone-planner"),
  "units-converter": () => import("@/tools/utilities/units-converter"),
  "qr-code": () => import("@/tools/utilities/qr-code"),
};

export default utilities;
