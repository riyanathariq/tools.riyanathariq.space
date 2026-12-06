import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NavLink } from "@/components/nav-link";
import { ToolGlyph } from "@/components/tool-glyph";
import { isLocale } from "@/i18n/config";
import { getCommon, getSlugText } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { CATEGORIES, isCategory, toolsInCategory } from "@/registry";

type Props = { params: Promise<{ lang: string; category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, category } = await params;
  if (!isLocale(lang) || !isCategory(category)) return {};
  const common = getCommon(lang);
  const cat = common.categories[category];
  return pageMetadata({
    lang,
    path: `/c/${category}`,
    title: common.hub.title.replace("{name}", cat.name),
    description: cat.description,
    // Empty hubs exist so links never 404, but are not worth indexing yet.
    index: toolsInCategory(category).length > 0,
  });
}

export default async function HubPage({ params }: Props) {
  const { lang, category } = await params;
  if (!isLocale(lang) || !isCategory(category)) notFound();
  const common = getCommon(lang);
  const cat = common.categories[category];
  const engines = toolsInCategory(category);

  return (
    <div>
      <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent-ink uppercase">{common.nav.catalog}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">{common.hub.title.replace("{name}", cat.name)}</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-muted">{cat.description}</p>

      {engines.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line-strong bg-raised px-4 py-10 text-center text-sm text-ink-muted">
          {common.hub.empty}
        </p>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {engines.map((tool) => {
            const text = getSlugText(lang, tool.slug);
            return (
              <li key={tool.slug} className="flex flex-col gap-3 rounded-2xl border border-line bg-raised p-4">
                <NavLink href={`/${lang}/t/${tool.slug}`} className="group flex items-start gap-3">
                  <ToolGlyph slug={tool.slug} />
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink group-hover:text-accent-ink">{text.name}</span>
                    <span className="block text-sm text-ink-muted">{text.description}</span>
                  </span>
                  {tool.cloud ? (
                    <span className="ml-auto shrink-0 rounded-full bg-premium-soft px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-premium-ink uppercase">
                      {common.badge.premium}
                    </span>
                  ) : null}
                </NavLink>
                {tool.presets?.length ? (
                  <div className="flex flex-wrap items-center gap-1.5 pl-[52px]">
                    <span className="sr-only">{common.hub.presets}:</span>
                    {tool.presets.map((p) => (
                      <NavLink
                        key={p.slug}
                        href={`/${lang}/t/${p.slug}`}
                        className="inline-flex min-h-8 items-center rounded-full border border-line-strong px-2.5 text-xs text-ink-muted hover:bg-sunken hover:text-ink"
                      >
                        {getSlugText(lang, p.slug).name}
                      </NavLink>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
