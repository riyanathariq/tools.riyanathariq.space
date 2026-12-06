import type { ToolMeta } from "@/registry/types";

const dev: ToolMeta[] = [
  {
    slug: "base64",
    category: "dev",
    icon: "64",
    accepts: ["base64"],
  },
  {
    slug: "url-encoding",
    category: "dev",
    icon: "%",
  },
  {
    slug: "html-entities",
    category: "dev",
    icon: "&;",
  },
  {
    slug: "json-escape",
    category: "dev",
    icon: "\\n",
  },
  {
    slug: "jwt",
    category: "dev",
    tags: ["security"],
    icon: "JWT",
    accepts: ["jwt"],
  },
  {
    slug: "uuid",
    category: "dev",
    icon: "ID",
    accepts: ["uuid"],
  },
  {
    slug: "ulid",
    category: "dev",
    icon: "UL",
  },
  {
    slug: "cron",
    category: "dev",
    tags: ["utilities"],
    icon: "* *",
    accepts: ["cron"],
  },
  {
    slug: "regex",
    category: "dev",
    tags: ["text"],
    icon: ".*",
  },
  {
    slug: "sql-format",
    category: "dev",
    tags: ["data"],
    icon: "SQL",
  },
  {
    slug: "curl-explainer",
    category: "dev",
    icon: "$_",
  },
  {
    slug: "url-parser",
    category: "dev",
    icon: "://",
    accepts: ["url"],
  },
  {
    slug: "cidr-calculator",
    category: "dev",
    icon: "/24",
  },
  {
    slug: "chmod-calculator",
    category: "dev",
    icon: "rwx",
  },
  {
    slug: "openapi-viewer",
    category: "dev",
    tags: ["data"],
    icon: "API",
  },
  {
    slug: "env-toml",
    category: "dev",
    tags: ["data"],
    icon: "env",
  },
  {
    slug: "cert-inspector",
    category: "dev",
    tags: ["security"],
    icon: "crt",
    accepts: ["pem"],
  },
];

export default dev;
