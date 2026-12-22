"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface SiteSettings {
  site_name?: string;
  /** Short line under the site name in the logo, e.g. "Smoke • Vape • Cigars". */
  site_tagline?: string;
  logo_url?: string | null;
  logo_width?: number | null;
  logo_height?: number | null;
  phone?: string;
  email?: string;
  address?: string;
  search_placeholder?: string;
  login_text?: string;
  register_text?: string;
  sale_label?: string;
  sale_url?: string;
  newsletter_enabled?: boolean;
  newsletter_title?: string;
  newsletter_placeholder?: string;
  newsletter_button_text?: string;
  seo_title?: string;
  seo_description?: string;
  homepage_heading?: string;
  catalog_background_logo_url?: string | null;
  footer_copyright?: string;
  footer_legal_notice?: string;
  business_hours_title?: string;
  nav_groups?: { label: string; keywords: string[]; names?: string[]; url?: string }[];
  nav_links?: { label: string; url: string }[];
  /** Plain links shown before the dropdown groups (Home, ...). */
  nav_links_before?: { label: string; url: string }[];
  /** When set, the "All Categories" menu shows exactly these links instead of every category. */
  /** Category menu entries: with category_id they set that category's icon; without one they are extra links. */
  all_categories?: { label: string; url: string; icon?: string; category_id?: number | null }[];
  utility_message?: string;
  utility_links?: { label: string; url: string }[];
  footer_columns?: { title: string; links: { label: string; url: string }[] }[];
  business_hours?: string[];
  /** Storefront colours (CSS hex); applied as CSS variables in the root layout. */
  theme?: Partial<Record<"navy" | "red" | "red_hover" | "bg" | "border" | "text" | "muted", string>>;
  /** Top bar links with a Font Awesome icon (e.g. "fa-solid fa-location-dot") and icon colour. */
  top_links?: { label: string; url: string; icon?: string; tone?: "red" | "navy" }[];
  helpline_label?: string;
  language_label?: string;
  currency_label?: string;
  search_all_label?: string;
  search_button_text?: string;
  account_text?: string;
  cart_label?: string;
  all_categories_label?: string;
  nav_promo?: { icon?: string; label?: string; highlight?: string };
  newsletter_text?: string;
  newsletter_success?: string;
  footer_about?: string;
  payment_labels?: string[];
  /** Small interface texts (cart drawer, product cards, footer labels). */
  labels?: Record<string, string | null | undefined>;
  /** Content pages edited in Admin → Homepage → Pages (plain text, see lib/pageText.ts). */
  pages?: Partial<Record<StorePageKey, StorePage>>;
  /** Intro paragraph of the Contact page. */
  contact_intro?: string | null;
  /** Banner above the Sale page products. */
  sale_banner_enabled?: boolean;
  sale_banner_title?: string | null;
  sale_banner_text?: string | null;
}

export type StorePageKey = "about" | "privacy" | "terms" | "blog";
export interface StorePage {
  title?: string | null;
  /** YYYY-MM-DD, shown as "Last updated". */
  updated_on?: string | null;
  body?: string | null;
}

export interface HomepageItem {
  id: number;
  kind: "content" | "heading" | "slide" | "brand" | "catalog" | "category";
  title: string | null;
  desktop_image_url: string;
  mobile_image_url: string | null;
  /** Pixel size of the uploaded desktop image (null for external images). */
  width?: number | null;
  height?: number | null;
  pdf_url: string | null;
  alt_text: string;
  link_url: string | null;
  /** Category cards: the linked category with its live product count. */
  category?: { id: number; name: string; slug: string; product_count: number } | null;
  sort_order: number;
  is_active: boolean;
}

export interface HomepageSection {
  id: number;
  type: "featured_category" | "banner" | "hero" | "product_carousel" | "brand_showcase" | "catalog_showcase" | "feature_list" | "notice" | "category_strip";
  title: string;
  /** In-page anchor id ("deals"), so links like "#deals" scroll to the section. */
  anchor?: string | null;
  settings: Record<string, unknown>;
  data: { product_ids?: number[] } | null;
  items: HomepageItem[];
  sort_order: number;
  is_active: boolean;
}

export interface HomepagePayload {
  client: string;
  label: string;
  site: SiteSettings;
  sections: HomepageSection[];
}

interface SiteConfigValue {
  homepage: HomepagePayload | null;
  site: SiteSettings;
  loaded: boolean;
  error: string | null;
  reload: () => void;
}

const SiteConfigContext = createContext<SiteConfigValue>({ homepage: null, site: {}, loaded: false, error: null, reload: () => undefined });

export function SiteConfigProvider({ children, initialHomepage = null }: { children: ReactNode; initialHomepage?: HomepagePayload | null }) {
  // The server passes the payload it already fetched, so the first render (and the HTML) has the real content.
  const [homepage, setHomepage] = useState<HomepagePayload | null>(initialHomepage);
  const [loaded, setLoaded] = useState(initialHomepage !== null);
  const [error, setError] = useState<string | null>(null);
  const [requestVersion, setRequestVersion] = useState(0);
  const reload = useCallback(() => {
    setLoaded(false);
    setError(null);
    setRequestVersion((value) => value + 1);
  }, []);

  useEffect(() => {
    if (requestVersion === 0 && initialHomepage) return;
    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
    const client = process.env.NEXT_PUBLIC_HOMEPAGE_CLIENT || "central-cstore";
    const controller = new AbortController();
    fetch(`${apiUrl}/api/homepage?client=${encodeURIComponent(client)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Homepage API returned ${response.status}`);
        return response.json() as Promise<HomepagePayload>;
      })
      .then((payload) => setHomepage(payload))
      .catch((error: unknown) => {
        if ((error as Error)?.name === "AbortError") return;
        setHomepage(null);
        setError((error as Error)?.message || "Homepage configuration could not be loaded.");
        if (process.env.NODE_ENV === "development") console.error("Site configuration could not be loaded", error);
      })
      .finally(() => setLoaded(true));
    return () => controller.abort();
  }, [initialHomepage, requestVersion]);

  // Title and description are rendered on the server (app/layout.tsx and per-page metadata);
  // overwriting document.title here used to give every page the same title.


  const value = useMemo(() => ({ homepage, site: homepage?.site ?? {}, loaded, error, reload }), [error, homepage, loaded, reload]);
  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
