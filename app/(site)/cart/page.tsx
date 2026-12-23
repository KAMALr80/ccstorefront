"use client";

import { useRef } from "react";
import Link from "next/link";
import { ProductImage } from "@/components/shared/ProductImage";
import { NoImage } from "@/components/shared/NoImage";
import { X, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCartTax } from "@/hooks/useCartTax";
import { useAuth } from "@/context/AuthContext";
import { useRequireAuth } from "@/components/auth/withAuth";
import { useToast } from "@/components/shared/Toast";

/** Page title; configurable until the client confirms the final name (NEXT_PUBLIC_CART_TITLE). */
const CART_TITLE = process.env.NEXT_PUBLIC_CART_TITLE?.trim() || "Cart · draft P.O.";

// ─── Step Indicator ────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  const steps = ["Cart", "Checkout", "Confirmation"];
  return (
    <div className="flex items-center gap-0">
      {steps.map((label, i) => {
        const n = i + 1;
        const active = n === step;
        const done = n < step;
        return (
          <div key={label} className="flex items-center">
            <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2.5">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : done
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground border border-border"
                }`}
              >
                {done ? "✓" : n}
              </span>
              <span
                className={`text-[12px] font-bold tracking-[0.04em] uppercase ${
                  active ? "text-cs-navy" : "sr-only text-muted-foreground sm:not-sr-only"
                }`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <span className="text-border text-[12px] select-none">→</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Qty Stepper ──────────────────────────────────────────────────────────

function QtyStepper({
  value,
  onChange,
  max,
  canIncrease = true,
  large = false,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  canIncrease?: boolean;
  /** Bigger touch targets (phones). */
  large?: boolean;
}) {
  const atMax = !canIncrease || (max !== undefined && value >= max);
  const box = large ? "w-9 h-9" : "w-7 h-7";
  return (
    <div className="inline-flex items-center overflow-hidden rounded-full border border-input bg-background shadow-xs">
      <button
        onClick={() => onChange(Math.max(0, value - 1))}
        aria-label="Decrease quantity"
        className={`${box} flex items-center justify-center text-[14px] text-foreground hover:bg-muted transition-colors`}
      >
        −
      </button>
      <span className={`${large ? "w-10 h-9 text-[13px] font-semibold" : "w-9 h-7 text-[12px]"} text-center text-foreground border-x border-border flex items-center justify-center`}>
        {value}
      </span>
      <button
        onClick={() => onChange(value + 1)}
        disabled={atMax}
        aria-label="Increase quantity"
        title={atMax && canIncrease ? "Maximum available quantity" : undefined}
        className={`${box} flex items-center justify-center text-[14px] text-foreground hover:bg-muted transition-colors disabled:cursor-not-allowed disabled:opacity-30`}
      >
        +
      </button>
    </div>
  );
}

// ─── Cart Page ────────────────────────────────────────────────────────────

export default function CartPage() {
  const { isLoading } = useRequireAuth();
  const { isApproved } = useAuth();
  const { items, itemCount, subtotal, updateQty, removeItem, isLoaded, notices, dismissNotices, allowOutOfStock } = useCart();
  const toast = useToast();

  /** Removes lines and confirms it; a failure is reported by the server message (also kept in the cart notices). */
  async function removeLines(lines: { product_id: number; name: string }[], label: string) {
    const results = await Promise.all(lines.map((line) => removeItem(line.product_id)));
    const failed = results.find((result) => !result.ok);
    if (failed) toast.error(failed.message ?? "The product could not be removed. Please try again.");
    else toast.success(`${label} removed from your cart.`);
  }
  /**
   * Quantity steppers: every click is sent, but only the last change for a line is confirmed, once the server
   * has accepted it, so fast clicking gives one toast. A failure is always reported.
   */
  const latestChange = useRef(new Map<number, number>());
  async function changeQty(line: { product_id: number; name: string }, qty: number) {
    const ticket = (latestChange.current.get(line.product_id) ?? 0) + 1;
    latestChange.current.set(line.product_id, ticket);
    const result = await updateQty(line.product_id, qty);
    if (!result.ok) return void toast.error(result.message ?? "The quantity could not be updated. Please try again.");
    if (latestChange.current.get(line.product_id) !== ticket) return;
    toast.success(`${line.name}: quantity updated to ${qty}.`);
    result.notices?.forEach((notice) => toast.info(notice));
  }
  // State tax for the current lines; re-quoted after every quantity change.
  const { data: tax, isFetching: taxLoading } = useCartTax(items);
  // Out-of-stock lines block checkout unless the server takes them as a backorder.
  const unavailableCount = allowOutOfStock ? 0 : items.filter((i) => i.in_stock === false).length;

  // Only the first load shows a loader; later background syncs update the cart in place (no flicker).
  if (isLoading || !isLoaded) {
    return (
      <div className="flex items-center justify-center h-60 text-[11px] font-medium text-muted-foreground tracking-widest uppercase">
        Loading cart…
      </div>
    );
  }

  // Group items: if parent_id is set, group under the parent; otherwise standalone
  type Group = {
    parentId: number | null | undefined;
    parentName: string | null | undefined;
    items: typeof items;
  };

  const groupMap = new Map<string, Group>();

  items.forEach((item) => {
    const key = item.parent_id ? String(item.parent_id) : `simple-${item.product_id}`;
    if (!groupMap.has(key)) {
      groupMap.set(key, {
        parentId: item.parent_id ?? item.product_id,
        parentName: item.parent_name ?? item.name,
        items: [],
      });
    }
    groupMap.get(key)!.items.push(item);
  });

  const groups = Array.from(groupMap.values());

  // A "line" is one cart row (a product or one variant); "units" is the quantity across all rows.
  const totalLines = items.length;
  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalProducts = groups.length;

  const TD = "px-2 sm:px-3 py-2.5 text-[12.5px] text-foreground border-b border-border align-middle";
  const TH = "px-2 sm:px-3 py-2 text-[10px] font-medium tracking-[0.08em] uppercase text-muted-foreground border-b border-border text-left bg-muted/60";

  return (
    <div className={`bg-cs-bg md:pb-20 ${isApproved && unavailableCount === 0 && items.length > 0 ? "pb-24 sm:pb-6" : "pb-6"}`}>
      {/* Page header */}
      <div className="mx-auto max-w-[1400px] px-4 pt-6 sm:px-8">
        <div className="flex flex-col gap-2 sm:gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[24px] sm:text-[32px] lg:text-[36px] font-extrabold text-cs-navy tracking-tight leading-tight">
              {CART_TITLE}
            </h1>
            <div className="mt-2 text-[11px] font-medium text-muted-foreground tracking-[0.06em] uppercase">
              {itemCount > 0
                ? `${totalProducts} product${totalProducts !== 1 ? "s" : ""} · ${totalLines} line${totalLines !== 1 ? "s" : ""} · ${totalUnits} unit${totalUnits !== 1 ? "s" : ""}`
                : "Your cart is empty"}
            </div>
          </div>
          <div className="max-w-full overflow-x-auto"><StepIndicator step={1} /></div>
        </div>
      </div>

      {/* Messages from the server: quantities capped to stock, products removed, failed updates */}
      {notices.length > 0 && (
        <div role="status" className="mx-auto mt-4 max-w-[1400px] px-4 sm:px-8">
          <div className="flex items-start justify-between gap-4 rounded-[1rem] border border-primary/20 bg-primary/5 px-4 py-3 shadow-sm">
            <ul className="space-y-1 text-[11.5px] text-foreground">
              {notices.map((notice) => <li key={notice}>{notice}</li>)}
            </ul>
            <button onClick={dismissNotices} aria-label="Dismiss cart messages" className="shrink-0 rounded-md text-muted-foreground hover:text-foreground">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-60 gap-4">
          <ShoppingCart size={32} className="text-muted-foreground" />
          <p className="text-[12px] text-muted-foreground">No items in your cart yet.</p>
          <Link
            href="/shop"
            className="inline-flex rounded-full bg-cs-red px-6 py-3 text-[14px] font-bold text-white hover:bg-cs-red-hover hover:text-primary/80 transition-colors"
          >
            → Browse products
          </Link>
        </div>
      ) : (
        <div className="mx-auto flex max-w-[1400px] flex-col items-stretch gap-4 px-4 py-4 sm:gap-6 sm:px-8 sm:py-6 lg:flex-row lg:items-start">
          {/* Left — Cart groups */}
          <div className="flex-1 min-w-0 space-y-3 sm:space-y-6">
            {groups.map((group) => {
              const groupTotal = group.items.reduce(
                (sum, i) => sum + i.price * i.quantity,
                0
              );
              const firstItem = group.items[0];
              const productId = group.parentId ?? firstItem.product_id;
              const productName = group.parentName ?? firstItem.name;
              // Variants of a grouped product carry their parent's id; a single product has none.
              const isGrouped = Boolean(firstItem.parent_id);

              return (
                <div
                  key={String(productId)}
                  className="overflow-hidden rounded-[1rem] border border-cs-border bg-white shadow-xs"
                >
                  {/* Group header */}
                  <div className="flex items-center gap-3 border-b border-border px-3 py-3 sm:flex-wrap sm:gap-y-2 sm:px-4">
                    <div className="w-14 h-14 sm:w-12 sm:h-12 relative overflow-hidden shrink-0 rounded-[0.75rem] border border-cs-border bg-white">
                      {firstItem.image ? (
                        <ProductImage
                          src={firstItem.image}
                          variants={firstItem.image_variants}
                          alt={productName ?? ""}
                          sizes="48px"
                          className="object-contain"
                        />
                      ) : (
                        <NoImage compact />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 sm:min-w-[140px]">
                      <Link
                        href={`/product/${productId}`}
                        className="line-clamp-2 font-bold text-[13.5px] leading-snug text-cs-text hover:text-cs-red transition-colors sm:line-clamp-none sm:block sm:truncate sm:text-[14px] sm:py-1 lg:py-0"
                      >
                        {productName}
                      </Link>
                      <div className="text-[10.5px] text-muted-foreground mt-0.5">
                        {group.items.length} line{group.items.length !== 1 ? "s" : ""}
                        {" · "}
                        <span className="font-bold text-cs-red">${groupTotal.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      {isGrouped && (
                        <Link
                          href={`/product/${productId}`}
                          title="Add another variant of this product"
                          className="hidden sm:inline-flex min-h-10 lg:min-h-0 items-center text-[10px] font-medium tracking-[0.06em] uppercase text-primary hover:text-primary/80 transition-colors"
                        >
                          + Add variant
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => void removeLines(group.items, productName ?? "Product")}
                        title={isGrouped ? "Remove every variant of this product" : "Remove this product"}
                        aria-label={isGrouped ? `Remove every variant of ${productName}` : `Remove ${productName}`}
                        className="inline-flex min-h-10 lg:min-h-0 items-center text-[10px] font-medium tracking-[0.06em] uppercase text-muted-foreground hover:text-destructive transition-colors max-sm:h-9 max-sm:w-9 max-sm:min-h-0 max-sm:justify-center max-sm:rounded-full max-sm:bg-cs-bg"
                      >
                        <i className="fa-regular fa-trash-can text-[13px] sm:hidden" aria-hidden="true" />
                        <span className="hidden sm:inline">{isGrouped ? "Remove group" : "Remove"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Phones: one row per line (variant name for grouped products), quantity and line total. */}
                  <ul className="divide-y divide-border sm:hidden">
                    {group.items.map((item) => (
                      <li key={item.product_id} className="px-3 py-3">
                        {isGrouped && (
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <span className={`text-[12.5px] leading-snug ${item.in_stock === false && !allowOutOfStock ? "text-muted-foreground line-through" : "text-foreground"}`}>{item.name}</span>
                            <button
                              type="button"
                              onClick={() => void removeLines([item], item.name)}
                              aria-label={`Remove ${item.name}`}
                              className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        )}
                        {item.in_stock === false && (
                          <span className={`mb-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.06em] ${allowOutOfStock ? "bg-amber-100 text-amber-900" : "bg-cs-red text-destructive-foreground"}`}>{allowOutOfStock ? "Backorder" : "Out of stock"}</span>
                        )}
                        <div className="flex items-center justify-between gap-3">
                          <QtyStepper
                            large
                            value={item.quantity}
                            max={item.max_quantity}
                            canIncrease={item.in_stock !== false}
                            onChange={(n) => (n <= 0 ? void removeLines([item], item.name) : void changeQty(item, n))}
                          />
                          <div className="text-right leading-tight">
                            <div className="text-[15px] font-extrabold text-cs-navy">${(item.price * item.quantity).toFixed(2)}</div>
                            <div className="text-[11px] text-muted-foreground">{item.quantity} × ${item.price.toFixed(2)}</div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Variant rows */}
                  <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full sm:min-w-[560px] md:min-w-[640px]">
                    <thead>
                      <tr>
                        <th className={`${TH} hidden md:table-cell`}>SKU</th>
                        <th className={TH}>Variant</th>
                        <th className={`${TH} hidden sm:table-cell text-right`}>Unit price</th>
                        <th className={`${TH} text-right`}>Qty</th>
                        <th className={`${TH} hidden sm:table-cell text-right`}>Line total</th>
                        <th className={`${TH} w-8`} />
                      </tr>
                    </thead>
                    <tbody>
                      {group.items.map((item) => (
                        <tr key={item.product_id} className="hover:bg-muted/40 transition-colors">
                          <td className={`${TD} hidden md:table-cell text-[11px] text-muted-foreground w-28`}>
                            {item.sku}
                          </td>
                          <td className={TD}>
                            <span className={item.in_stock === false && !allowOutOfStock ? "text-muted-foreground line-through" : "text-foreground"}>{item.name}</span>
                            {item.in_stock === false && (
                              <span className={`ml-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.06em] ${allowOutOfStock ? "bg-amber-100 text-amber-900" : "bg-cs-red text-destructive-foreground"}`}>
                                {allowOutOfStock ? "Backorder" : "Out of stock"}
                              </span>
                            )}
                          </td>
                          <td className={`${TD} hidden sm:table-cell text-right`}>
                            ${item.price.toFixed(2)}
                          </td>
                          <td className={`${TD} text-right`}>
                            <QtyStepper
                              value={item.quantity}
                              max={item.max_quantity}
                              canIncrease={item.in_stock !== false}
                              onChange={(n) => (n <= 0 ? void removeLines([item], item.name) : void changeQty(item, n))}
                            />
                          </td>
                          <td className={`${TD} hidden sm:table-cell text-right font-extrabold text-cs-navy`}>
                            ${(item.price * item.quantity).toFixed(2)}
                          </td>
                          <td className={`${TD} text-center w-8`}>
                            <button
                              type="button"
                              onClick={() => void removeLines([item], item.name)}
                              title="Remove item"
                              className="-m-2 inline-grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors lg:m-0 lg:h-auto lg:w-auto"
                              aria-label="Remove item"
                            >
                              <X size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Phones: total and checkout stay in reach at the bottom of the screen. */}
          {isApproved && unavailableCount === 0 && (
            <>
              <div style={{ bottom: "var(--tabbar-height, 0px)" }} className="fixed inset-x-0 z-30 flex items-center justify-between gap-3 border-t border-cs-border bg-white/95 px-4 py-2.5 shadow-[0_-6px_20px_rgba(15,23,42,0.08)] backdrop-blur-md sm:hidden">
                <div className="leading-tight">
                  <div className="text-[11px] text-muted-foreground">Total · {totalUnits} unit{totalUnits !== 1 ? "s" : ""}</div>
                  <div className="text-[18px] font-extrabold text-cs-red">${(tax?.available && !tax.state_required && tax.total != null ? tax.total : subtotal).toFixed(2)}</div>
                </div>
                <Link href="/checkout" className="rounded-full bg-primary px-6 py-3 text-[14px] font-bold text-white shadow-xs hover:bg-cs-red-hover">
                  Checkout →
                </Link>
              </div>
            </>
          )}

          {/* Right — Order summary */}
          <div className="w-full shrink-0 rounded-[1rem] border border-cs-border bg-white shadow-xs lg:w-[300px]">
            <div className="px-5 py-4 border-b border-border">
              <span className="text-[16px] font-extrabold tracking-tight text-cs-navy">
                Order summary
              </span>
            </div>

            <div className="px-5 py-4 space-y-3">
              <div className="flex justify-between text-[12.5px]">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[12.5px]">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-muted-foreground">At checkout</span>
              </div>
              <div className="flex justify-between gap-3 text-[12.5px]">
                <span className="text-muted-foreground">Tax{tax?.available && !tax.state_required && tax.state ? ` (${tax.state})` : ""}</span>
                <span className={tax?.available && tax.total_tax != null && !tax.state_required ? "font-semibold text-foreground" : "text-muted-foreground"}>
                  {!isApproved
                    ? "—"
                    : tax?.state_required
                      ? "At checkout"
                      : tax && !tax.available
                        ? "Added on processing"
                        : tax?.total_tax != null
                          ? `$${tax.total_tax.toFixed(2)}`
                          : taxLoading
                            ? "Calculating…"
                            : "—"}
                </span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-[13.5px]">
                <span className="text-cs-navy font-extrabold text-[15px]">Total</span>
                <span className="text-cs-red font-extrabold text-[18px]">${(tax?.available && !tax.state_required && tax.total != null ? tax.total : subtotal).toFixed(2)}</span>
              </div>
              {isApproved && tax?.state_required && (
                <p className="text-[11px] leading-snug text-muted-foreground">Tax depends on your state. It is worked out at checkout once your address has a state.</p>
              )}
            </div>

            <div className="px-5 pb-5">
              {isApproved && unavailableCount > 0 ? (
                <div className="rounded-[0.75rem] border border-destructive/30 bg-destructive/5 px-4 py-3 text-center">
                  <p className="text-[11px] text-destructive">
                    Remove {unavailableCount === 1 ? "the out-of-stock item" : `${unavailableCount} out-of-stock items`} to continue.
                  </p>
                </div>
              ) : isApproved ? (
                <Link
                  href="/checkout"
                  className="block w-full rounded-full bg-primary px-5 py-3 text-center text-[14px] font-bold text-white shadow-xs hover:bg-cs-red-hover transition-colors"
                >
                  Continue to checkout →
                </Link>
              ) : (
                <div className="rounded-[0.75rem] border border-border bg-muted/40 px-4 py-3 text-center">
                  <p className="text-[11px] text-muted-foreground">
                    Account pending approval
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    You&apos;ll be notified when your account is approved.
                  </p>
                </div>
              )}

              <Link
                href="/shop"
                className="block mt-3 py-2 lg:py-0 text-center text-[13px] font-bold text-cs-navy hover:text-cs-red transition-colors"
              >
                ← Continue shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
