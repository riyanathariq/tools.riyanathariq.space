import type { Metadata } from "next";
import { Figtree, Fira_Code } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { AuthProvider } from "@/components/auth-provider";
import { CatalogProvider } from "@/components/catalog-provider";
import { ToastProvider } from "@/components/toast";
import { ToolsShell } from "@/components/tools-shell";
import { I18nProvider } from "@/i18n/client";
import { isLocale, locales } from "@/i18n/config";
import { getCatalog, getCommon } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import "../globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
});

type Props = { children: ReactNode; params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const common = getCommon(lang);
  const base = pageMetadata({ lang, path: "", title: common.site.homeTitle, description: common.site.description });
  return {
    ...base,
    metadataBase: new URL(siteConfig.url),
    title: { default: `${common.site.name} · ${siteConfig.shortName}`, template: `%s · ${siteConfig.shortName}` },
    applicationName: common.site.name,
    authors: [{ name: siteConfig.author, url: siteConfig.authorUrl }],
    creator: siteConfig.author,
  };
}

/** Applies the saved theme before first paint so there is no light/dark flash. */
const themeScript = `try{var t=localStorage.getItem("tl-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${figtree.variable} ${firaCode.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full font-sans">
        <I18nProvider lang={lang} messages={{ common: getCommon(lang) }}>
          <CatalogProvider entries={getCatalog(lang)}>
            <ToastProvider>
              <AuthProvider>
                <ToolsShell>{children}</ToolsShell>
              </AuthProvider>
            </ToastProvider>
          </CatalogProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
