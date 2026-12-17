"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductImage } from "@/components/shared/ProductImage";
import { NoImage } from "@/components/shared/NoImage";
import { StockDot } from "./StockDot";
import { QtyStepper } from "./QtyStepper";
import { PriceGate } from "./PriceGate";
import { BuyGate } from "./BuyGate";
import { type Product } from "@/hooks/useProducts";

interface ProductGridProps {
  products: Product[];
  showBrand?: boolean;
  showDiscountPct?: boolean;
  loading?: boolean;
  onQtyChange?: (qtyMap: Record<number, number>) => void;
}

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[1rem] border border-cs-border bg-white p-3 shadow-xs animate-pulse">
      <div className="aspect-square rounded-[0.75rem] bg-cs-bg" />
      <div className="p-3 space-y-2">
        <div className="h-3 w-1/3 rounded-sm bg-muted" />
        <div className="h-4 w-4/5 rounded-sm bg-muted" />
        <div className="h-3 w-1/2 rounded-sm bg-muted" />
        <div className="mt-3 h-7 rounded-sm bg-muted" />
      </div>
    </div>
  );
}


export function ProductGrid({
  products,
  showBrand = true,
  showDiscountPct = false,
  loading = false,
  onQtyChange,
}: ProductGridProps) {
  const [qtyMap, setQtyMap] = useState<Record<number, number>>({});

  function setQty(productId: number, qty: number) {
    const next = { ...qtyMap, [productId]: qty };
    setQtyMap(next);
    onQtyChange?.(next);
  }

  function renderPrice(p: Product) {
    return (
      <PriceGate pricesVisible={p.prices_visible}>
        {p.on_sale && p.sale_price !== null ? (
          <span className="flex items-baseline gap-1.5 font-mono">
            <span className="text-[15px] font-extrabold text-cs-red">
              ${p.sale_price.toFixed(2)}
            </span>
            <span className="text-[11px] text-muted-foreground line-through">
              ${p.regular_price?.toFixed(2)}
            </span>
            {showDiscountPct && p.regular_price && (
              <span className="font-mono text-[10.5px] text-destructive">
                {Math.round((1 - p.sale_price / p.regular_price) * 100)}% off
              </span>
            )}
          </span>
        ) : (
          <span className="text-[15px] font-extrabold text-cs-navy">
            {p.current_price !== null ? `$${p.current_price.toFixed(2)}` : "—"}
          </span>
        )}
      </PriceGate>
    );
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 pt-3">
        {Array.from({ length: 10 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="mt-3 rounded-[1rem] border border-cs-border bg-white py-16 text-center text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground shadow-sm">
        No products found
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 pt-3">
      {products.map((p, index) => {
        const isGrouped = p.type === "grouped" && p.children && p.children.length > 0;

        return (
          <div
            key={p.id}
            className="group flex flex-col rounded-[1rem] border border-cs-border bg-white p-3 text-card-foreground shadow-xs transition-all duration-300 hover:border-cs-red/30 hover:shadow-lg"
          >
            {/* Image */}
            <Link href={`/product/${p.id}`} className="relative block aspect-square overflow-hidden rounded-[0.75rem] bg-cs-bg">
              {p.image ? (
                <ProductImage
                  src={p.image}
                  variants={p.image_variants}
                  alt={p.name}
                  sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 20vw"
                  priority={index < 4}
                  className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <NoImage />
              )}
              {p.on_sale && (
                <span className="absolute left-2 top-2 rounded-full bg-cs-red px-2.5 py-1 text-[10px] font-extrabold uppercase leading-none tracking-wider text-white shadow-xs">
                  SALE
                </span>
              )}
            </Link>

            {/* Body */}
            <div className="pt-3 flex flex-col flex-1 gap-1 min-w-0">
              {showBrand && p.brand && (
                <div className="truncate">
                  {p.brand.id ? (
                    <Link
                      href={`/brand/${p.brand.id}`}
                      className="font-mono text-[10px] uppercase tracking-[0.05em] text-primary transition-colors hover:text-primary/80"
                    >
                      {p.brand.name}
                    </Link>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.05em] text-muted-foreground">
                      {p.brand.name}
                    </span>
                  )}
                </div>
              )}

              <Link
                href={`/product/${p.id}`}
                className="line-clamp-2 text-[13.5px] font-bold leading-snug text-cs-text transition-colors hover:text-cs-red"
              >
                {p.name}
              </Link>

              <span className="font-mono text-[10.5px] text-muted-foreground">{p.sku}</span>

              <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                {renderPrice(p)}
                <StockDot inStock={p.in_stock} stockQuantity={p.stock_quantity} stockStatus={p.stock_status} />
              </div>

              <div className="pt-1">
                {isGrouped ? (
                  <Link
                    href={`/product/${p.id}`}
                    className="block w-full rounded-full border border-cs-border py-2 text-center text-[10.5px] font-medium uppercase tracking-[0.06em] text-primary transition-colors hover:border-primary/50 hover:bg-accent"
                  >
                    {p.children!.length} variants →
                  </Link>
                ) : (
                  <BuyGate>
                    <QtyStepper
                      value={qtyMap[p.id] ?? 0}
                      onChange={(n) => setQty(p.id, n)}
                      disabled={!p.in_stock}
                    />
                  </BuyGate>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
