import business from "@/registry/loaders/business";
import cloud from "@/registry/loaders/cloud";
import data from "@/registry/loaders/data";
import design from "@/registry/loaders/design";
import dev from "@/registry/loaders/dev";
import files from "@/registry/loaders/files";
import image from "@/registry/loaders/image";
import indonesia from "@/registry/loaders/indonesia";
import media from "@/registry/loaders/media";
import pdf from "@/registry/loaders/pdf";
import security from "@/registry/loaders/security";
import social from "@/registry/loaders/social";
import text from "@/registry/loaders/text";
import utilities from "@/registry/loaders/utilities";
import type { ToolComponent, ToolLoaders } from "@/registry/types";

/**
 * slug → dynamic import of the engine's component, merged from one file per category.
 *
 * Kept apart from the registry data on purpose: server components import the registry, and an
 * `import()` of a "use client" module inside the server graph turns every tool into a client
 * reference of the root layout, pulling all of them into the first page load. Only client
 * components may import this file.
 */
export const loaders: ToolLoaders = {
  ...dev,
  ...data,
  ...text,
  ...image,
  ...pdf,
  ...design,
  ...security,
  ...utilities,
  ...files,
  ...media,
  ...business,
  ...social,
  ...indonesia,
  ...cloud,
};

export async function loadTool(engine: string): Promise<ToolComponent> {
  const load = loaders[engine];
  if (!load) throw new Error(`No loader for tool "${engine}"`);
  return (await load()).default;
}
