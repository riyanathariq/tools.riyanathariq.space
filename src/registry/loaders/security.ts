import type { ToolLoaders } from "@/registry/types";

/** Code for the "security" engines. Client-only: see src/registry/loaders/index.ts. */
const security: ToolLoaders = {
  "hashing": () => import("@/tools/security/hashing"),
  "hmac": () => import("@/tools/security/hmac"),
  "key-generator": () => import("@/tools/security/key-generator"),
  "password-generator": () => import("@/tools/security/password-generator"),
  "password-hash": () => import("@/tools/security/password-hash"),
};

export default security;
