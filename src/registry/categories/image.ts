import type { ToolMeta } from "@/registry/types";

const image: ToolMeta[] = [
  {
    slug: "image-converter",
    category: "image",
    icon: "img",
    accepts: ["image"],
    produces: ["image"],
    continueIn: ["images-to-pdf"],
    presets: [
      { slug: "jpg-to-png", state: { from: "jpeg", to: "image/png" } },
      { slug: "png-to-webp", state: { from: "png", to: "image/webp" } },
      { slug: "webp-to-jpg", state: { from: "webp", to: "image/jpeg" } },
    ],
  },
  {
    slug: "ascii-art",
    category: "image",
    tags: ["text", "design"],
    icon: "A/",
  },
];

export default image;
