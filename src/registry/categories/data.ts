import type { ToolMeta } from "@/registry/types";

const data: ToolMeta[] = [
  {
    slug: "json-prettier",
    category: "data",
    tags: ["dev"],
    icon: "{ }",
    accepts: ["json"],
  },
  {
    slug: "json-path",
    category: "data",
    tags: ["dev"],
    icon: "$.",
    accepts: ["json"],
  },
  {
    slug: "yaml-json",
    category: "data",
    tags: ["dev"],
    icon: "yml",
  },
];

export default data;
