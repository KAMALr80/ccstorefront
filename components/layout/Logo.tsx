"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";

interface LogoProps {
  /** Tailwind classes for the whole lockup (height of the icon). The icon is contained (never cropped or stretched). */
  className?: string;
  loading?: "eager" | "lazy";
}

/**
 * Brand logo from the CMS, shown like the homepage header: the uploaded logo on its own (it carries the wordmark).
 * With no logo uploaded the site name is shown as text instead. Nothing here is hard-coded.
 */
export function Logo({ className = "h-11 sm:h-14", loading = "lazy" }: LogoProps) {
  const { site } = useSiteConfig();
  if (!site.logo_url && !site.site_name) return null;
  return (
    <Link
      href="/"
      aria-label={`${site.site_name || "Website"} home`}
      className={`flex shrink-0 items-center gap-2.5 no-underline outline-none focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-cs-navy/60 sm:gap-3 ${className}`}
    >
      {site.logo_url ? (
        <Image
          src={site.logo_url}
          alt=""
          width={site.logo_width || 160}
          height={site.logo_height || 80}
          loading={loading}
          className="h-full w-auto object-contain"
        />
      ) : (
        <span className="flex min-w-0 flex-col justify-center leading-none">
          <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-cs-navy sm:text-2xl">{site.site_name}</span>
          {site.site_tagline && <span className="mt-1 hidden whitespace-nowrap text-[10px] font-medium text-cs-muted sm:block">{site.site_tagline}</span>}
        </span>
      )}
    </Link>
  );
}
