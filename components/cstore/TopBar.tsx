"use client";

import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { useSiteHref } from "./site";

/** Utility strip above the header: store links, help line, info links, language and currency. */
export function TopBar() {
  const { site } = useSiteConfig();
  const href = useSiteHref();
  const topLinks = site.top_links ?? [];
  const infoLinks = site.utility_links ?? [];

  return (
    <div className="hidden border-b border-cs-border bg-cs-bg text-xs text-cs-muted md:block">
      <div className="container-1920 flex h-10 items-center justify-between gap-4 whitespace-nowrap">
        <div className="flex min-w-0 items-center gap-6">
          {topLinks.map((link, index) => (
            <Link key={`${link.label}-${index}`} href={href(link.url)} className={`${index === 0 ? "flex" : "hidden md:flex"} items-center gap-1.5 transition hover:text-cs-navy`}>
              {link.icon && <i className={`${link.icon} ${link.tone === "navy" ? "text-cs-navy" : "text-cs-red"}`} />}
              <span>{link.label}</span>
            </Link>
          ))}
          {site.phone && (
            <>
              <span className="hidden text-[#cbd5e1] lg:inline-block">|</span>
              <span className="hidden lg:inline-block">
                {site.helpline_label} <strong className="font-bold text-cs-navy">{site.phone}</strong>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-5">
          {infoLinks.map((link, index) => (
            <Link key={`${link.label}-${index}`} href={href(link.url)} className="hidden transition hover:text-cs-navy lg:inline">{link.label}</Link>
          ))}
          {infoLinks.length > 0 && <span className="hidden text-[#cbd5e1] lg:inline">|</span>}
          <div className="flex items-center gap-3 font-semibold text-cs-navy">
            {site.language_label && <span className="cursor-pointer hover:text-cs-red">{site.language_label} <i className="fa-solid fa-chevron-down ml-0.5 text-[9px]" /></span>}
            {site.currency_label && <span className="cursor-pointer hover:text-cs-red">{site.currency_label} <i className="fa-solid fa-chevron-down ml-0.5 text-[9px]" /></span>}
          </div>
        </div>
      </div>
    </div>
  );
}
