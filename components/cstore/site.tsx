"use client";

/* eslint-disable @next/next/no-img-element -- CMS image URLs are runtime values; getImageProps keeps them on the Next image optimizer. */
import { getImageProps } from "next/image";
import { usePathname } from "next/navigation";
import { useCallback } from "react";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { imageVariant, variantSrcSet, type ImageVariants } from "@/lib/imageVariants";

/**
 * Interface text from the admin (site settings → labels). `{name}`-style placeholders are filled from `values`.
 * The fallback is only used while a label has not been saved in the admin yet.
 */
export function useLabel() {
  const { site } = useSiteConfig();
  return useCallback(
    (key: string, fallback = "", values: Record<string, string | number> = {}) => {
      const text = site.labels?.[key] ?? fallback;
      return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match));
    },
    [site.labels],
  );
}

/**
 * CMS links such as "#deals" point at sections of the homepage. Off the homepage they become "/#deals",
 * so the visitor is taken to the homepage section instead of nothing happening.
 */
export function useSiteHref() {
  const pathname = usePathname();
  return useCallback((url: string | null | undefined) => {
    const href = (url ?? "").trim() || "#";
    if (href === "#") return pathname === "/" ? "#" : "/";
    return href.startsWith("#") && pathname !== "/" ? `/${href}` : href;
  }, [pathname]);
}

export function formatPrice(value: number | null | undefined) {
  return `$${(value ?? 0).toFixed(2)}`;
}

interface CmsImageProps {
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  sizes: string;
  className?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}

/**
 * An image from the backend, resized by the Next image optimizer (WebP/AVIF, srcset) when its pixel size is known.
 * It stays an ordinary in-flow <img>, so it sizes and lays out exactly like a plain image tag.
 */
export function CmsImage({ src, alt, width, height, sizes, className, loading = "lazy", fetchPriority }: CmsImageProps) {
  if (!width || !height) return <img src={src} alt={alt} className={className} loading={loading} fetchPriority={fetchPriority} />;
  const { props } = getImageProps({ src, alt, width, height, sizes, loading, fetchPriority });
  const { style, ...rest } = props;
  void style;
  return <img {...rest} alt={alt} className={className} />;
}

interface ProductPhotoProps extends Omit<CmsImageProps, "src"> {
  src: string | null | undefined;
  variants?: ImageVariants | null;
}

/**
 * Product photo in normal flow. With the API's WebP variants the browser picks the right size straight from
 * the backend (static files, no second resize hop); without them it falls back to the Next image optimizer.
 */
export function ProductPhoto({ src, variants, alt, width, height, sizes, className, loading = "lazy", fetchPriority }: ProductPhotoProps) {
  const srcSet = variantSrcSet(variants);
  if (srcSet) {
    return (
      <img
        src={imageVariant(src, variants, 512) ?? undefined}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={width ?? undefined}
        height={height ?? undefined}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        className={className}
      />
    );
  }
  return src ? <CmsImage src={src} alt={alt} width={width} height={height} sizes={sizes} className={className} loading={loading} fetchPriority={fetchPriority} /> : null;
}
