import type { ToolLoaders } from "@/registry/types";

/** Code for the "cloud" engines. Client-only: see src/registry/loaders/index.ts. */
const cloud: ToolLoaders = {
  "smtp-tester": () => import("@/tools/cloud/smtp-tester"),
  "webhook-bin": () => import("@/tools/cloud/webhook-bin"),
};

export default cloud;
