import type { Metadata } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans, Roboto } from "next/font/google";
import { Providers } from "./providers";
import { SITE_URL, getHomepagePayload, getSiteSettings } from "@/lib/site";
import { cn } from "@/lib/utils";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./theme.css";

// Storefront font, served from this site (no request to Google at runtime).
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["400", "500", "700"],
  display: "swap",
  subsets: ["latin"],
});

const geistHeading = Geist({
  variable: "--font-geist-heading",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const configuredTheme = process.env.NEXT_PUBLIC_THEME?.trim();
const siteTheme = configuredTheme === "pallet" ? "pallet" : "forge";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  const siteName = site.site_name || "";
  const defaultTitle = site.seo_title || siteName;
  return {
    metadataBase: new URL(SITE_URL),
    // Child pages set a short title ("Shop", a product name, ...) and get " | Site name" appended.
    title: { default: defaultTitle, template: `%s | ${siteName}` },
    description: site.seo_description,
    applicationName: siteName,
    // The tab icon is the CMS logo (no icon files in the app folder).
    icons: site.logo_url ? { icon: [{ url: site.logo_url }], shortcut: [{ url: site.logo_url }], apple: [{ url: site.logo_url }] } : undefined,
    openGraph: {
      type: "website",
      siteName,
      title: defaultTitle,
      description: site.seo_description,
      images: site.logo_url ? [{ url: site.logo_url, alt: siteName }] : undefined,
    },
    twitter: { card: "summary", title: defaultTitle, description: site.seo_description },
  };
}

const THEME_VARIABLES = {
  navy: "--cs-navy",
  red: "--cs-red",
  red_hover: "--cs-red-hover",
  bg: "--cs-bg",
  border: "--cs-border",
  text: "--cs-text",
  muted: "--cs-muted",
} as const;

/** Colours saved in the admin (site settings → theme) as CSS variables; only valid hex values are used. */
function ThemeStyle({ theme }: { theme?: Partial<Record<keyof typeof THEME_VARIABLES, string>> }) {
  const rules = Object.entries(THEME_VARIABLES)
    .map(([key, variable]) => [variable, theme?.[key as keyof typeof THEME_VARIABLES]] as const)
    .filter(([, value]) => typeof value === "string" && /^#[0-9a-fA-F]{3,8}$/.test(value))
    .map(([variable, value]) => `${variable}:${value};`)
    .join("");
  return rules ? <style>{`:root{${rules}}`}</style> : null;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const homepage = await getHomepagePayload();
  return (
    <html
      lang="en"
      data-theme={siteTheme}
      className={cn(
        jakarta.variable,
        roboto.variable,
        geistHeading.variable,
        geistMono.variable,
        "h-full scroll-smooth font-sans",
      )}
    >
      <head>
        <ThemeStyle theme={homepage?.site.theme} />
      </head>
      <body className="cs-body flex min-h-full flex-col antialiased selection:bg-cs-red selection:text-white">
        <Providers initialHomepage={homepage}>{children}</Providers>
      </body>
    </html>
  );
}
