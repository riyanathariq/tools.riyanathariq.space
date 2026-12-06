import type { Metadata } from "next";

import { SlugListPage } from "@/components/slug-list-page";
import { isLocale } from "@/i18n/config";
import { getCommon } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const common = getCommon(lang);
  return pageMetadata({ lang, path: "/favorites", title: common.favorites.title, description: common.favorites.description, index: false });
}

export default function Page() {
  return <SlugListPage list="favorites" />;
}
