import type { ToolMeta } from "@/registry/types";

const security: ToolMeta[] = [
  {
    slug: "hashing",
    category: "security",
    tags: ["dev"],
    icon: "#",
  },
  {
    slug: "hmac",
    category: "security",
    tags: ["dev"],
    icon: "HM",
  },
  {
    slug: "key-generator",
    category: "security",
    tags: ["dev"],
    icon: "key",
  },
  {
    slug: "password-generator",
    category: "security",
    icon: "***",
  },
  {
    slug: "password-hash",
    category: "security",
    tags: ["dev"],
    icon: "bc",
  },
];

export default security;
