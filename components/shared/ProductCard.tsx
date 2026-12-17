"use client";

import Link from "next/link";
import { ProductImage } from "@/components/shared/ProductImage";
import { NoImage } from "@/components/shared/NoImage";
import { Heart } from "lucide-react";
import { StockDot } from "./StockDot";
import { PriceGate } from "./PriceGate";
import { type Product } from "@/hooks/useProducts";

export type ProductCardData = Pick<
  Product,
  "id" | "name" | "sku" | "brand" | "current_price" |
  "sale_price" | "regular_price" | "on_sale" | "in_stock" | "stock_quantity" | "stock_status" |
  "prices_visible" | "image" | "image_variants"
>;

interface ProductCardProps {
  product: ProductCardData;
  onWishlistToggle?: (id: number) => void;
  wishlisted?: boolean;
}


export function ProductCard({ product, onWishlistToggle, wishlisted = false }: ProductCardProps) {
  return (
    <div className="group relative flex flex-col rounded-[1rem] border border-cs-border bg-white p-4 text-card-foreground shadow-xs transition-all duration-300 hover:border-cs-red/30 hover:shadow-lg">
      {/* Image */}
      <Link href={`/product/${product.id}`} className="relative block aspect-square overflow-hidden rounded-[0.75rem] bg-cs-bg">
        {product.image ? (
          <ProductImage
            src={product.image}
            variants={product.image_variants}
            alt={product.name}
            sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            className="object-contain p-4 group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <NoImage />
        )}
        {product.on_sale && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-cs-red px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs">
            SALE
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col pt-4">
        {product.brand?.name && (
          <Link
            href={product.brand.id ? `/brand/${product.brand.id}` : "#"}
            className="font-mono text-[10px] uppercase tracking-[0.06em] text-primary transition-colors hover:text-primary/80"
          >
            {product.brand.name}
          </Link>
        )}
        <Link href={`/product/${product.id}`} className="block mt-0.5">
          <h3 className="line-clamp-2 text-[14px] font-bold leading-snug text-cs-text transition-colors hover:text-cs-red">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <PriceGate pricesVisible={product.prices_visible}>
            {product.on_sale && product.sale_price !== null ? (
              <span className="flex items-baseline gap-1.5 text-[16px]">
                <span className="font-extrabold text-cs-red">${product.sale_price.toFixed(2)}</span>
                <span className="text-[11px] text-muted-foreground line-through">${product.regular_price?.toFixed(2)}</span>
              </span>
            ) : (
              <span className="text-[16px] font-extrabold text-cs-navy">
                {product.current_price !== null ? `$${product.current_price.toFixed(2)}` : "—"}
              </span>
            )}
          </PriceGate>

          <StockDot inStock={product.in_stock} stockQuantity={product.stock_quantity} stockStatus={product.stock_status} />
        </div>
      </div>

      {/* Wishlist button */}
      {onWishlistToggle && (
        <button
          onClick={() => onWishlistToggle(product.id)}
          className="absolute right-6 top-6 flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/90 shadow-sm transition-colors hover:bg-background"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            size={14}
            className={wishlisted ? "fill-destructive text-destructive" : "text-muted-foreground"}
          />
        </button>
      )}
    </div>
  );
}
