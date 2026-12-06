import type { ToolMeta } from "@/registry/types";

const pdf: ToolMeta[] = [
  {
    slug: "pdf-merge",
    category: "pdf",
    icon: "pdf",
    accepts: ["pdf"],
    produces: ["pdf"],
    continueIn: ["pdf-compress", "pdf-organize", "pdf-split"],
  },
  {
    slug: "pdf-split",
    category: "pdf",
    icon: "pdf",
    accepts: ["pdf"],
  },
  {
    slug: "pdf-organize",
    category: "pdf",
    icon: "pdf",
    accepts: ["pdf"],
  },
  {
    slug: "images-to-pdf",
    category: "pdf",
    tags: ["image"],
    icon: "pdf",
    accepts: ["image"],
    produces: ["pdf"],
    continueIn: ["pdf-compress", "pdf-merge"],
  },
  {
    slug: "pdf-to-images",
    category: "pdf",
    tags: ["image"],
    icon: "pdf",
    accepts: ["pdf"],
  },
  {
    slug: "pdf-compress",
    category: "pdf",
    icon: "pdf",
    accepts: ["pdf"],
  },
];

export default pdf;
