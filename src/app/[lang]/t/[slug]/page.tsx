import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ToolPageClient } from "@/app/[lang]/t/[slug]/tool-page-client";
import { JsonLd } from "@/components/json-ld";
import { ToolHeader } from "@/components/tool-workspace";
import { MessagesScope } from "@/i18n/client";
import { isLocale } from "@/i18n/config";
import { getCommon, getSlugText, getToolText } from "@/i18n/dictionaries";
import { pageMetadata, toolJsonLd, toolSeoTitle } from "@/lib/seo";
import { allSlugs, resolveSlug } from "@/registry";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const hit = resolveSlug(slug);
  if (!isLocale(lang) || !hit) return {};
  const text = getSlugText(lang, slug);
  const common = getCommon(lang);
  return pageMetadata({
    lang,
    path: `/t/${slug}`,
    title: toolSeoTitle(text.name, lang),
    description: `${text.description} ${hit.tool.cloud ? common.site.cloudNote : common.site.privacy}`,
    keywords: text.keywords,
  });
}

export default async function ToolPage({ params }: Props) {
  const { lang, slug } = await params;
  const hit = resolveSlug(slug);
  if (!isLocale(lang) || !hit) notFound();

  const text = getSlugText(lang, slug);
  const engine = getToolText(lang, hit.tool.slug);

  return (
    <>
      <JsonLd
        data={toolJsonLd({ lang, slug, name: text.name, description: text.description, keywords: text.keywords })}
      />
      <ToolHeader
        name={text.name}
        description={text.description}
        info={engine.info}
        slug={slug}
        parent={hit.preset ? engine.name : undefined}
      />
      <MessagesScope messages={{ [hit.tool.slug]: engine.ui }}>
        <ToolPageClient engine={hit.tool.slug} preset={hit.preset?.state} />
      </MessagesScope>
    </>
  );
}
