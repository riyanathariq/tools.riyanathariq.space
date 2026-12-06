import type { ToolMeta } from "@/registry/types";

const utilities: ToolMeta[] = [
  {
    slug: "datetime",
    category: "utilities",
    tags: ["dev"],
    icon: "dt",
    accepts: ["timestamp"],
  },
  {
    slug: "timezone-planner",
    category: "utilities",
    icon: "tz",
  },
  {
    slug: "units-converter",
    category: "utilities",
    icon: "u",
  },
  {
    slug: "qr-code",
    category: "utilities",
    tags: ["image"],
    icon: "QR",
  },
];

export default utilities;
