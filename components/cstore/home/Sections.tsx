"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { HomepageItem, HomepageSection } from "@/context/SiteConfigContext";
import { useHomeProducts } from "@/components/home/HomeProducts";
import type { Product } from "@/hooks/useProducts";
import { CmsImage, useLabel, useSiteHref } from "../site";
import { ProductCard } from "./ProductCard";

type Settings = Record<string, unknown>;
const text = (settings: Settings, key: string) => (typeof settings[key] === "string" ? (settings[key] as string) : "");

// ─── Hero: one large banner with text + two image banners ─────────────────────────────────────────────

export function HeroBento({ section }: { section: HomepageSection }) {
  const href = useSiteHref();
  const settings = section.settings as Settings;
  const main = section.items.find((item) => item.kind === "slide");
  const side = section.items.filter((item) => item.kind === "content").slice(0, 2);
  const background = /^#[0-9a-fA-F]{3,8}$/.test(text(settings, "background_color")) ? text(settings, "background_color") : "#031424";

  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24">
      <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-6 lg:grid-cols-12">
        <div
          style={{ "--hero-bg": background, backgroundColor: background } as CSSProperties}
          className="group relative flex min-h-[360px] flex-col justify-center overflow-hidden rounded-[1.25rem] border border-cs-border/60 shadow-md sm:min-h-[420px] sm:rounded-[1.5rem] lg:col-span-8 lg:min-h-[510px]"
        >
          {main && (
            <CmsImage
              src={main.desktop_image_url}
              alt={main.alt_text}
              width={main.width}
              height={main.height}
              sizes="(min-width: 1024px) 66vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-right transition duration-700 ease-out group-hover:scale-[1.02]"
            />
          )}
          {/* Left gradient so the text stays readable over the photo. */}
          <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_right,var(--hero-bg),rgb(0_0_0/0.2))] sm:bg-[linear-gradient(to_right,var(--hero-bg),rgb(5_28_48/0.85),rgb(0_0_0/0.2))]" />

          <div className="relative z-20 flex max-w-xl flex-col items-start justify-center space-y-4 p-6 sm:space-y-5 sm:p-10 lg:p-12 xl:p-14">
            <h1 className="text-[1.7rem] font-black leading-[1.15] tracking-tight text-white sm:text-4xl sm:leading-10 lg:text-5xl lg:leading-none">
              {text(settings, "heading")}
              {text(settings, "heading_highlight") && (
                <>
                  {" "}
                  <br className="hidden sm:inline" />
                  <span className="text-cs-red">{text(settings, "heading_highlight")}</span>
                </>
              )}
            </h1>
            {text(settings, "subtitle") && <p className="max-w-lg text-[13.5px] font-medium leading-relaxed text-[#e2e8f0]/90 sm:text-base sm:leading-6">{text(settings, "subtitle")}</p>}
            {text(settings, "cta_text") && (
              <div className="pt-1 sm:pt-2">
                <Link href={href(text(settings, "cta_url"))} className="inline-flex items-center gap-2.5 rounded-full bg-cs-red px-6 py-3 text-sm font-extrabold sm:px-7 sm:py-3.5 text-white shadow-md transition hover:bg-cs-red-hover hover:shadow-lg">
                  <span>{text(settings, "cta_text")}</span>
                  <i className="fa-solid fa-arrow-right text-xs" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Below lg the two banners keep their own shape (side by side on tablets), so the artwork is never cut. */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:col-span-4 lg:flex lg:flex-col lg:justify-between">
          {side.map((item) => (
            <div
              key={item.id}
              style={{ "--banner-ratio": item.width && item.height ? `${item.width} / ${item.height}` : "16 / 9" } as CSSProperties}
              className="group relative flex aspect-(--banner-ratio) overflow-hidden rounded-[1.25rem] border border-cs-border/60 shadow-xs sm:rounded-[1.5rem] lg:aspect-auto lg:min-h-[230px] lg:flex-1"
            >
              {/* Small laptops: a narrow column, so keep the banner's text side (left) in view. */}
              <BannerLink item={item} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" loading="eager" imageClassName="lg:object-left xl:object-center" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BannerLink({ item, sizes, loading, imageClassName = "" }: { item: HomepageItem; sizes: string; loading?: "eager" | "lazy"; imageClassName?: string }) {
  const href = useSiteHref();
  return (
    <Link href={href(item.link_url)} aria-label={item.title || item.alt_text} className="relative block h-full w-full overflow-hidden rounded-[inherit]">
      <CmsImage
        src={item.desktop_image_url}
        alt={item.alt_text}
        width={item.width}
        height={item.height}
        sizes={sizes}
        loading={loading}
        className={`h-full w-full rounded-[inherit] object-cover transition duration-500 group-hover:scale-[1.02] ${imageClassName}`}
      />
    </Link>
  );
}

// ─── Three promotional banners ───────────────────────────────────────────────────────────────────────

export function PromoTrio({ section }: { section: HomepageSection }) {
  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24">
      {/* Phones swipe through the banners; tablets and up show all three in a row. */}
      <div className="category-track -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:gap-6">
        {section.items.map((item) => (
          <div key={item.id} className="group relative flex aspect-[16/9.5] w-[85%] shrink-0 snap-center overflow-hidden rounded-[1.25rem] border border-cs-border/60 shadow-xs sm:w-auto sm:rounded-[1.5rem]">
            <BannerLink item={item} sizes="(min-width: 640px) 33vw, 85vw" />
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Shop by Categories ─────────────────────────────────────────────────────────────────────────────

export function CategoryStrip({ section }: { section: HomepageSection }) {
  const href = useSiteHref();
  const label = useLabel();
  const settings = section.settings as Settings;
  const products = label("products_suffix", "Products");

  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[1.35rem] font-extrabold tracking-tight text-cs-navy sm:text-3xl">{section.title}</h2>
        {text(settings, "action_text") && (
          <Link href={href(text(settings, "action_url"))} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-bold text-cs-red hover:underline">
            <span>{text(settings, "action_text")}</span>
            <i className="fa-solid fa-arrow-right text-[10px]" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-5 xl:grid-cols-8">
        {section.items.map((item) => (
          <Link key={item.id} href={href(item.link_url ?? (item.category ? `/category/${item.category.id}` : null))} className="gromark-card group flex flex-col items-center rounded-[1rem] border border-cs-border bg-cs-bg px-1.5 py-3 text-center hover:bg-white sm:p-5">
            <div className="mb-2 flex aspect-square w-full max-w-24 items-center sm:mb-3.5 sm:h-24 sm:w-24 justify-center overflow-hidden rounded-full border border-cs-border bg-white p-1">
              <CmsImage src={item.desktop_image_url} alt={item.alt_text} width={item.width} height={item.height} sizes="96px" className="h-full w-full rounded-full object-contain p-1 transition duration-300 group-hover:scale-110" />
            </div>
            <h3 className="line-clamp-2 text-[11.5px] font-bold leading-tight text-cs-navy transition group-hover:text-cs-red sm:text-sm sm:leading-normal">{item.title || item.category?.name}</h3>
            {item.category && <span className="mt-0.5 text-[10.5px] text-cs-muted sm:text-xs">{item.category.product_count} {products}</span>}
          </Link>
        ))}
      </div>
    </section>
  );
}

// ─── Service highlights bar ─────────────────────────────────────────────────────────────────────────

const LEGACY_ICONS: Record<string, string> = {
  truck: "fa-solid fa-truck-fast",
  store: "fa-solid fa-store",
  clock: "fa-regular fa-clock",
  shield: "fa-solid fa-shield-halved",
  tag: "fa-solid fa-tag",
  phone: "fa-solid fa-phone",
};

export function ServiceBar({ section }: { section: HomepageSection }) {
  const features = Array.isArray(section.settings.features) ? (section.settings.features as { icon: string; title: string; text?: string }[]) : [];
  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 rounded-[1rem] border border-cs-border bg-cs-bg p-4 sm:p-8">
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-6 lg:grid-cols-4">
        {features.map((feature, index) => (
          <div key={`${feature.title}-${index}`} className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cs-border bg-white text-base text-cs-red sm:h-12 sm:w-12 sm:text-lg">
              <i className={LEGACY_ICONS[feature.icon] ?? feature.icon} />
            </div>
            <div>
              <h3 className="text-[13px] font-bold leading-snug text-cs-navy sm:text-sm">{feature.title}</h3>
              {feature.text && <p className="mt-0.5 text-[11.5px] leading-snug text-cs-muted sm:text-xs">{feature.text}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Product sections (Deals of the Week and product rows) ─────────────────────────────────────────

/** Products of a section in the admin's order. (The header search shows its own live results.) */
function useSectionProducts(section: HomepageSection): Product[] {
  const products = useHomeProducts();
  return useMemo(
    () => (section.data?.product_ids ?? []).flatMap((id) => products.get(id) ?? []),
    [products, section.data?.product_ids],
  );
}

function remaining(endsAt: number | null, now: number) {
  const total = endsAt ? Math.max(0, Math.floor((endsAt - now) / 1000)) : 0;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${Math.floor(total / 3600)}h : ${pad(Math.floor((total % 3600) / 60))}m : ${pad(total % 60)}s`;
}

function Countdown({ endsAt }: { endsAt: string }) {
  const end = Number.isNaN(Date.parse(endsAt)) ? null : Date.parse(endsAt);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  // The server render has no clock of its own; the time appears as soon as the page is live.
  return <span suppressHydrationWarning>{now === null ? "" : remaining(end, now)}</span>;
}

/**
 * Phones: a row of cards you swipe sideways (two in view, the next one peeking). Tablets and up: the grid.
 * `inset` is for the framed Deals box, whose frame already gives the side space.
 */
function ProductRail({ products, empty, inset = false }: { products: Product[]; empty?: string; inset?: boolean }) {
  if (products.length === 0) {
    return empty ? <div className="py-8 text-center text-sm font-semibold text-cs-muted">{empty}</div> : null;
  }
  return (
    <div
      className={`category-track flex snap-x snap-mandatory gap-2.5 overflow-x-auto sm:grid sm:snap-none sm:grid-cols-3 sm:gap-5 sm:overflow-visible lg:grid-cols-5 ${
        inset ? "scroll-px-0" : "-mx-4 scroll-px-4 px-4 sm:mx-0 sm:px-0 lg:gap-6"
      }`}
    >
      {products.map((product) => (
        <div key={product.id} className="flex w-[44%] shrink-0 snap-start sm:w-auto [&>*]:w-full">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

export function DealsSection({ section }: { section: HomepageSection }) {
  const settings = section.settings as Settings;
  const products = useSectionProducts(section);

  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 space-y-4 sm:space-y-6">
      <div className="flex flex-col justify-between gap-2 border-b border-cs-border pb-3 sm:flex-row sm:items-center sm:gap-4 sm:pb-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 className="text-[1.35rem] font-extrabold tracking-tight text-cs-navy sm:text-3xl">{section.title}</h2>
          {text(settings, "ends_at") && (
            <span className="whitespace-nowrap rounded-full bg-cs-red px-3 py-1 text-[11px] font-bold tabular-nums text-white sm:text-xs">
              {text(settings, "badge_text")} <Countdown endsAt={text(settings, "ends_at")} />
            </span>
          )}
        </div>
        {text(settings, "subtitle") && <p className="text-xs font-semibold text-cs-muted">{text(settings, "subtitle")}</p>}
      </div>

      <div className="rounded-[1.25rem] border-2 border-cs-red bg-cs-bg/40 p-2.5 sm:rounded-[1.5rem] sm:p-6">
        <ProductRail products={products} empty={text(settings, "empty_text")} inset />
      </div>
    </section>
  );
}

export function ProductRowSection({ section }: { section: HomepageSection }) {
  const href = useSiteHref();
  const products = useSectionProducts(section);
  const tabs = Array.isArray(section.settings.tabs) ? (section.settings.tabs as { label: string; url?: string | null }[]) : [];

  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 space-y-4 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-cs-border pb-3 sm:pb-4 lg:flex-row lg:items-center lg:gap-4">
        <div>
          <h2 className="text-[1.35rem] font-extrabold tracking-tight text-cs-navy sm:text-3xl">{section.title}</h2>
        </div>
        {tabs.length > 0 && (
          <div className="category-track -mx-4 flex items-center gap-2 overflow-x-auto whitespace-nowrap px-4 sm:mx-0 sm:px-0">
            {tabs.map((tab, index) =>
              tab.url ? (
                <Link key={`${tab.label}-${index}`} href={href(tab.url)} className="px-3 py-2 text-xs font-semibold text-cs-muted hover:text-cs-red">{tab.label}</Link>
              ) : (
                <span key={`${tab.label}-${index}`} className="rounded-full border border-cs-border bg-cs-bg px-4 py-2 text-xs font-bold text-cs-navy">{tab.label}</span>
              ),
            )}
          </div>
        )}
      </div>

      <ProductRail products={products} />
    </section>
  );
}
