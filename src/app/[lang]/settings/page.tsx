import type { Metadata } from "next";

import { SettingsPanel } from "@/components/settings-panel";
import { isLocale } from "@/i18n/config";
import { getCommon } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const common = getCommon(lang);
  return pageMetadata({ lang, path: "/settings", title: common.settings.title, description: common.settings.description, index: false });
}

export default function SettingsPage() {
  return <SettingsPanel />;
}
