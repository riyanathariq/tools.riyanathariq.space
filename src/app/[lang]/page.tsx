import type { Metadata } from "next";

import { HomePageClient } from "@/app/[lang]/home-page-client";
import { JsonLd } from "@/components/json-ld";
import { isLocale } from "@/i18n/config";
import { getCatalog, getCommon } from "@/i18n/dictionaries";
import { homeJsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const common = getCommon(lang);
  return pageMetadata({
    lang,
    path: "",
    title: `${common.site.homeTitle} · tools.riyanathariq.space`,
    description: common.site.description,
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) return null;
  const common = getCommon(lang);
  const engines = getCatalog(lang).filter((e) => e.slug === e.engine);
  return (
    <>
      <JsonLd data={homeJsonLd({ lang, name: common.site.name, description: common.site.description, tools: engines })} />
      <HomePageClient />
    </>
  );
}
