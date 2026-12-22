import type { Metadata } from "next";
import { StaticContentPage } from "@/components/shared/StaticContentPage";
import { PageText } from "@/components/shared/PageText";
import type { StorePageKey } from "@/context/SiteConfigContext";
import { formatPhone } from "@/lib/phone";
import { excerpt, getSiteSettings } from "@/lib/site";
import { formatPageDate, pagePlainText } from "@/lib/pageText";

/** Title, description and canonical of a content page, from its text in Admin → Homepage → Pages. */
export async function storePageMetadata(key: StorePageKey, path: string, fallbackTitle: string): Promise<Metadata> {
  const site = await getSiteSettings();
  const page = site.pages?.[key];
  return {
    title: page?.title || fallbackTitle,
    description: excerpt(pagePlainText(page?.body)),
    alternates: { canonical: path },
  };
}

/** A content page (About, Privacy, Terms, Blog) whose text comes from the backend. */
export async function StoreContentPage({ pageKey, eyebrow, fallbackTitle, children }: { pageKey: StorePageKey; eyebrow: string; fallbackTitle: string; children?: React.ReactNode }) {
  const site = await getSiteSettings();
  const page = site.pages?.[pageKey];
  const updated = formatPageDate(page?.updated_on);
  const tokens = { email: site.email, phone: formatPhone(site.phone, site.address), site_name: site.site_name };

  return (
    <StaticContentPage eyebrow={eyebrow} title={page?.title || fallbackTitle}>
      {updated && <p><strong>Last updated:</strong> {updated}</p>}
      {page?.body?.trim() ? <PageText body={page.body} tokens={tokens} /> : <p>This page is being updated. Please check back soon.</p>}
      {children}
    </StaticContentPage>
  );
}
