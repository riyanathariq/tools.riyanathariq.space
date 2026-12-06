import type { ToolLoaders } from "@/registry/types";

/** Code for the "pdf" engines. Client-only: see src/registry/loaders/index.ts. */
const pdf: ToolLoaders = {
  "pdf-merge": () => import("@/tools/pdf/pdf-merge"),
  "pdf-split": () => import("@/tools/pdf/pdf-split"),
  "pdf-organize": () => import("@/tools/pdf/pdf-organize"),
  "images-to-pdf": () => import("@/tools/pdf/images-to-pdf"),
  "pdf-to-images": () => import("@/tools/pdf/pdf-to-images"),
  "pdf-compress": () => import("@/tools/pdf/pdf-compress"),
};

export default pdf;
