"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/shared/Toast";
import { PriceGate } from "@/components/shared/PriceGate";
import { BuyGate, LoginToBuy } from "@/components/shared/BuyGate";
import type { Product } from "@/hooks/useProducts";
import { imageVariant } from "@/lib/imageVariants";
import { CmsImage, formatPrice, useLabel } from "../site";

/**
 * Product card: badge, square photo, category, name, price (old price struck through when on sale) and "Add".
 * Signed-out visitors get "Login to see prices" (unless guest prices are on) and "Login to Buy" instead of "Add".
 */
export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isAuthenticated, isLoading } = useAuth();
  const signedOut = !isLoading && !isAuthenticated;
  const toast = useToast();
  const label = useLabel();
  const [adding, setAdding] = useState(false);
  const image = imageVariant(product.image, product.image_variants, 512);
  const categoryLabel = product.sub_category?.name ?? product.category?.name ?? "";
  const price = product.current_price ?? 0;
  const oldPrice = product.on_sale ? product.regular_price : null;
  const href = `/product/${product.id}`;

  async function add() {
    if (adding) return;
    setAdding(true);
    const result = await addItem({ product_id: product.id, name: product.name, sku: product.sku, image: product.image, price, parent_id: product.parent_id }, 1);
    setAdding(false);
    if (!result.ok) {
      toast.error(result.message ?? "Your cart could not be updated. Please try again.");
      return;
    }
    toast.success(label("added_to_cart", "Added {name} to cart", { name: product.name }));
    result.notices?.forEach((notice) => toast.info(notice));
  }

  const priceTag = (
    <div>
      <span className="text-lg font-extrabold text-cs-navy">{formatPrice(price)}</span>
      {oldPrice !== null && oldPrice !== undefined && <span className="ml-1.5 text-xs text-cs-muted line-through">{formatPrice(oldPrice)}</span>}
    </div>
  );

  return (
    <div className="gromark-card group relative flex flex-col justify-between rounded-[1rem] border border-cs-border bg-white p-4">
      <div>
        {product.badge && (
          <span className="absolute left-6 top-6 z-10 rounded-full bg-cs-red px-2.5 py-0.5 text-[11px] font-bold text-white">{product.badge}</span>
        )}

        <Link href={href} className="product-img-box mb-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-[0.75rem] bg-white p-4">
          {image && <CmsImage src={image} alt={product.name} width={800} height={800} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw" className="product-img-zoom h-full w-full object-contain" />}
        </Link>

        <span className="block text-[11px] font-semibold uppercase tracking-wider text-cs-muted">{categoryLabel}</span>

        <h3 className="mt-1 line-clamp-2 min-h-[40px] text-sm font-bold leading-snug text-cs-navy transition group-hover:text-cs-red">
          <Link href={href}>{product.name}</Link>
        </h3>
      </div>

      {signedOut ? (
        <div className="mt-3.5 space-y-3 border-t border-cs-border pt-3.5">
          <PriceGate pricesVisible={product.prices_visible}>{priceTag}</PriceGate>
          <LoginToBuy />
        </div>
      ) : (
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-cs-border pt-3.5">
          <PriceGate pricesVisible={product.prices_visible}>{priceTag}</PriceGate>

          <BuyGate placeholderClassName="h-8 w-20">
            <button
              type="button"
              onClick={add}
              disabled={adding || !product.in_stock}
              className="flex items-center gap-1.5 rounded-full border border-cs-border bg-cs-bg px-3.5 py-2 text-xs font-bold text-cs-navy transition hover:border-cs-red hover:bg-cs-red hover:text-white disabled:opacity-60"
            >
              <i className="fa-solid fa-plus text-[10px]" />
              <span>{label("add_to_cart", "Add")}</span>
            </button>
          </BuyGate>
        </div>
      )}
    </div>
  );
}
