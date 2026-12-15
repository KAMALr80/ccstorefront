"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { HomepageItem, HomepageSection } from "@/context/SiteConfigContext";
import { useHomeProducts } from "@/components/home/HomeProducts";
import type { Product } from "@/hooks/useProducts";
import { CmsImage, useLabel, useSiteHref } from "../site";
import { useStoreState } from "../StoreState";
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
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div
          style={{ "--hero-bg": background, backgroundColor: background } as CSSProperties}
          className="group relative flex min-h-[450px] flex-col justify-center overflow-hidden rounded-[1.5rem] border border-cs-border/60 shadow-md sm:min-h-[480px] lg:col-span-8 lg:min-h-[510px]"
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

          <div className="relative z-20 flex max-w-xl flex-col items-start justify-center space-y-5 p-7 sm:p-10 lg:p-12 xl:p-14">
            <h1 className="text-3xl font-black leading-[1.12] tracking-tight text-white sm:text-4xl sm:leading-10 lg:text-5xl lg:leading-none">
              {text(settings, "heading")}
              {text(settings, "heading_highlight") && (
                <>
                  {" "}
                  <br className="hidden sm:inline" />
                  <span className="text-cs-red">{text(settings, "heading_highlight")}</span>
                </>
              )}
            </h1>
            {text(settings, "subtitle") && <p className="max-w-lg text-sm font-medium leading-relaxed text-[#e2e8f0]/90 sm:text-base sm:leading-6">{text(settings, "subtitle")}</p>}
            {text(settings, "cta_text") && (
              <div className="pt-2">
                <Link href={href(text(settings, "cta_url"))} className="inline-flex items-center gap-2.5 rounded-full bg-cs-red px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-cs-red-hover hover:shadow-lg">
                  <span>{text(settings, "cta_text")}</span>
                  <i className="fa-solid fa-arrow-right text-xs" />
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-4">
          {side.map((item) => (
            <div key={item.id} className="group relative flex min-h-[230px] flex-1 overflow-hidden rounded-[1.5rem] border border-cs-border/60 shadow-xs">
              <BannerLink item={item} sizes="(min-width: 1024px) 33vw, 100vw" loading="eager" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BannerLink({ item, sizes, loading }: { item: HomepageItem; sizes: string; loading?: "eager" | "lazy" }) {
  const href = useSiteHref();
  return (
    <Link href={href(item.link_url)} aria-label={item.title || item.alt_text} className="relative block h-full w-full overflow-hidden rounded-[1.5rem]">
      <CmsImage
        src={item.desktop_image_url}
        alt={item.alt_text}
        width={item.width}
        height={item.height}
        sizes={sizes}
        loading={loading}
        className="h-full w-full rounded-[1.5rem] object-cover transition duration-500 group-hover:scale-[1.02]"
      />
    </Link>
  );
}

// ─── Three promotional banners ───────────────────────────────────────────────────────────────────────

export function PromoTrio({ section }: { section: HomepageSection }) {
  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {section.items.map((item) => (
          <div key={item.id} className="group relative flex aspect-[16/9.5] overflow-hidden rounded-[1.5rem] border border-cs-border/60 shadow-xs">
            <BannerLink item={item} sizes="(min-width: 768px) 33vw, 100vw" />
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
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold tracking-tight text-cs-navy sm:text-3xl">{section.title}</h2>
        {text(settings, "action_text") && (
          <Link href={href(text(settings, "action_url"))} className="flex items-center gap-1.5 text-xs font-bold text-cs-red hover:underline">
            <span>{text(settings, "action_text")}</span>
            <i className="fa-solid fa-arrow-right text-[10px]" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 xl:grid-cols-8">
        {section.items.map((item) => (
          <Link key={item.id} href={href(item.link_url ?? (item.category ? `/category/${item.category.id}` : null))} className="gromark-card group flex flex-col items-center rounded-[1rem] border border-cs-border bg-cs-bg p-5 text-center hover:bg-white">
            <div className="mb-3.5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-cs-border bg-white p-1">
              <CmsImage src={item.desktop_image_url} alt={item.alt_text} width={item.width} height={item.height} sizes="96px" className="h-full w-full rounded-full object-contain p-1 transition duration-300 group-hover:scale-110" />
            </div>
            <h3 className="text-sm font-bold text-cs-navy transition group-hover:text-cs-red">{item.title || item.category?.name}</h3>
            {item.category && <span className="mt-0.5 text-xs text-cs-muted">{item.category.product_count} {products}</span>}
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
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 rounded-[1rem] border border-cs-border bg-cs-bg p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature, index) => (
          <div key={`${feature.title}-${index}`} className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-cs-border bg-white text-lg text-cs-red">
              <i className={LEGACY_ICONS[feature.icon] ?? feature.icon} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-cs-navy">{feature.title}</h3>
              {feature.text && <p className="mt-0.5 text-xs text-cs-muted">{feature.text}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Product sections (Deals of the Week and product rows) ─────────────────────────────────────────

/** Products of a section in the admin's order, narrowed by the header search (text + category). */
function useSectionProducts(section: HomepageSection): Product[] {
  const products = useHomeProducts();
  const { query, categoryId } = useStoreState();
  return useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (section.data?.product_ids ?? []).flatMap((id) => {
      const product = products.get(id);
      if (!product) return [];
      const categoryLabel = product.sub_category?.name ?? product.category?.name ?? "";
      const matchCategory = categoryId === "all" || String(product.category?.id) === categoryId;
      const matchText = !needle || product.name.toLowerCase().includes(needle) || categoryLabel.toLowerCase().includes(needle);
      return matchCategory && matchText ? [product] : [];
    });
  }, [categoryId, products, query, section.data?.product_ids]);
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

export function DealsSection({ section }: { section: HomepageSection }) {
  const settings = section.settings as Settings;
  const products = useSectionProducts(section);

  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-cs-border pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-cs-navy sm:text-3xl">{section.title}</h2>
          {text(settings, "ends_at") && (
            <span className="rounded-full bg-cs-red px-3 py-1 text-xs font-bold text-white">
              {text(settings, "badge_text")} <Countdown endsAt={text(settings, "ends_at")} />
            </span>
          )}
        </div>
        {text(settings, "subtitle") && <p className="text-xs font-semibold text-cs-muted">{text(settings, "subtitle")}</p>}
      </div>

      <div className="rounded-[1.5rem] border-2 border-cs-red bg-cs-bg/40 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {products.length > 0
            ? products.map((product) => <ProductCard key={product.id} product={product} />)
            : <div className="col-span-full py-8 text-center text-sm font-semibold text-cs-muted">{text(settings, "empty_text")}</div>}
        </div>
      </div>
    </section>
  );
}

export function ProductRowSection({ section }: { section: HomepageSection }) {
  const href = useSiteHref();
  const products = useSectionProducts(section);
  const tabs = Array.isArray(section.settings.tabs) ? (section.settings.tabs as { label: string; url?: string | null }[]) : [];

  return (
    <section id={section.anchor ?? undefined} aria-label={section.title} className="scroll-mt-24 space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-cs-border pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-cs-navy sm:text-3xl">{section.title}</h2>
        </div>
        {tabs.length > 0 && (
          <div className="flex items-center gap-2">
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

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}
