import type { ToolMeta } from "@/registry/types";

const text: ToolMeta[] = [
  {
    slug: "text-diff",
    category: "text",
    tags: ["dev"],
    icon: "±",
  },
  {
    slug: "text-case",
    category: "text",
    tags: ["dev"],
    icon: "Aa",
  },
  {
    slug: "text-toolkit",
    category: "text",
    tags: ["data"],
    icon: "Tt",
    accepts: ["text", "csv"],
  },
  {
    slug: "lorem-ipsum",
    category: "text",
    tags: ["design"],
    icon: "Lo",
  },
  {
    slug: "markdown-preview",
    category: "text",
    tags: ["dev"],
    icon: "md",
  },
];

export default text;
