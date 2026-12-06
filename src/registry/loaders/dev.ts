import type { ToolLoaders } from "@/registry/types";

/** Code for the "dev" engines. Client-only: see src/registry/loaders/index.ts. */
const dev: ToolLoaders = {
  "base64": () => import("@/tools/dev/base64"),
  "url-encoding": () => import("@/tools/dev/url-encoding"),
  "html-entities": () => import("@/tools/dev/html-entities"),
  "json-escape": () => import("@/tools/dev/json-escape"),
  "jwt": () => import("@/tools/dev/jwt"),
  "uuid": () => import("@/tools/dev/uuid"),
  "ulid": () => import("@/tools/dev/ulid"),
  "cron": () => import("@/tools/dev/cron"),
  "regex": () => import("@/tools/dev/regex"),
  "sql-format": () => import("@/tools/dev/sql-format"),
  "curl-explainer": () => import("@/tools/dev/curl-explainer"),
  "url-parser": () => import("@/tools/dev/url-parser"),
  "cidr-calculator": () => import("@/tools/dev/cidr-calculator"),
  "chmod-calculator": () => import("@/tools/dev/chmod-calculator"),
  "openapi-viewer": () => import("@/tools/dev/openapi-viewer"),
  "env-toml": () => import("@/tools/dev/env-toml"),
  "cert-inspector": () => import("@/tools/dev/cert-inspector"),
};

export default dev;
