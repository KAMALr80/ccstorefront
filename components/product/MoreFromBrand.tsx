"use client";

import Link from "next/link";
import { useRef } from "react";
import { useProducts, type Product } from "@/hooks/useProducts";
import { ProductCard } from "@/components/cstore/home/ProductCard";
import { RELATED_LIMIT as SHOWN, otherBrandProducts } from "@/lib/relatedProducts";

const FRAME = "mx-4 mt-8 md:mx-6 md:mt-10 lg:mx-8";
const HEADING = "text-[1.2rem] font-extrabold tracking-tight text-cs-navy sm:text-2xl";
/** Card widths in the row: two in view on phones (the next one peeking), then three, four and five. */
const SLOT = "flex w-[44%] shrink-0 snap-start sm:w-[31%] md:w-[23.5%] xl:w-[19%] [&>*]:w-full";

/**
 * "More from {brand}" on the product page, from the products API (`brand_id`, best sellers first), as a row of
 * the storefront's product cards: swiped sideways on touch screens, arrow buttons from tablets up. Cards follow
 * the account's price rules (prices only for approved buyers). No brand: no section.
 */
export function MoreFromBrand({ product }: { product: Product }) {
  const brand = product.brand;
  const railRef = useRef<HTMLDivElement>(null);
  const { data, isLoading, isError } = useProducts(
    { brand_id: brand?.id, per_page: SHOWN + 2, sort: "best_selling" },
    { enabled: !!brand }
  );

  if (!brand || isError) return null;
  const title = `More from ${brand.name}`;

  if (isLoading) {
    return (
      <section aria-label={title} aria-busy="true" data-more-from-brand="loading" className={FRAME}>
        <div className="mb-4 h-7 w-56 animate-pulse rounded-full bg-muted" />
        <div className="flex gap-2.5 overflow-hidden sm:gap-4">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={`${SLOT} h-72 animate-pulse rounded-[1rem] bg-muted`} />
          ))}
        </div>
      </section>
    );
  }

  const others = otherBrandProducts(data?.data ?? [], product);
  if (others.length === 0) {
    return (
      <section aria-label={title} data-more-from-brand="empty" className={FRAME}>
        <h2 className={`${HEADING} mb-2`}>{title}</h2>
        <p className="text-[13px] text-muted-foreground">
          This is the only {brand.name} product in the catalogue right now.{" "}
          <Link href="/shop" className="font-bold text-cs-red hover:underline">Browse all products</Link>
        </p>
      </section>
    );
  }

  const total = data?.meta.total ?? 0;
  const scroll = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (rail) rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow = "hidden h-9 w-9 items-center justify-center rounded-full border border-cs-border bg-white text-cs-navy transition hover:border-cs-navy hover:bg-cs-navy hover:text-white sm:flex";

  return (
    <section aria-label={title} data-more-from-brand="list" className={FRAME}>
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-cs-border pb-3">
        <h2 className={`${HEADING} min-w-0 truncate`}>{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {total > others.length + 1 && (
            <Link href={`/brand/${brand.id}`} className="mr-1 flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-cs-red hover:underline">
              View all <i className="fa-solid fa-arrow-right text-[10px]" aria-hidden="true" />
            </Link>
          )}
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous products" className={arrow}>
            <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next products" className={arrow}>
            <i className="fa-solid fa-chevron-right text-xs" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div ref={railRef} className="category-track -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:gap-4 sm:px-0">
        {others.map((item) => (
          <div key={item.id} className={SLOT}>
            <ProductCard product={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
