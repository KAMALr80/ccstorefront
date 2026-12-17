"use client";

/* eslint-disable @next/next/no-img-element -- small cart thumbnails straight from the catalogue */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/shared/Toast";
import { formatPrice, useLabel } from "./site";
import { useStoreState } from "./StoreState";

/** Slide-over shopping cart opened from the header. Lines, quantities and totals come from the real cart. */
export function CartDrawer() {
  const { cartOpen, setCartOpen } = useStoreState();
  const { items, subtotal, updateQty } = useCart();
  const label = useLabel();
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const loginHref = `/login?returnTo=${encodeURIComponent(pathname || "/")}`;

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setCartOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  async function changeQty(productId: number, quantity: number) {
    const result = await updateQty(productId, quantity);
    if (!result.ok && result.message) toast.error(result.message);
  }

  return (
    <>
      <div onClick={() => setCartOpen(false)} className={`fixed inset-0 z-50 bg-[#0f172a]/40 ${cartOpen ? "" : "hidden"}`} aria-hidden="true" />
      <aside
        aria-label={label("cart_title", "Shopping Cart")}
        aria-hidden={!cartOpen}
        inert={!cartOpen}
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md transform flex-col bg-white transition-[transform,visibility] duration-300 ${cartOpen ? "shadow-2xl" : "invisible translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-cs-border p-6">
          <h3 className="text-lg font-extrabold text-cs-navy">{label("cart_title", "Shopping Cart")}</h3>
          <button type="button" onClick={() => setCartOpen(false)} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full bg-cs-bg text-cs-muted hover:text-cs-navy">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        {!isAuthenticated ? (
          // A visitor has no cart: say how to get one instead of an empty cart and a dead checkout button.
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cs-bg text-2xl text-cs-navy">
              <i className="fa-solid fa-lock" />
            </span>
            <div>
              <p className="text-base font-extrabold text-cs-navy">{label("cart_guest_title", "Sign in to start an order")}</p>
              <p className="mt-1 text-sm text-cs-muted">{label("cart_guest_text", "Prices and ordering are for approved business accounts.")}</p>
            </div>
            <div className="flex w-full flex-col gap-2.5">
              <Link href={loginHref} onClick={() => setCartOpen(false)} className="w-full rounded-full bg-cs-red py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-cs-red-hover">
                {label("sign_in", "Sign In")}
              </Link>
              <Link href="/register" onClick={() => setCartOpen(false)} className="w-full rounded-full border border-cs-border bg-white py-3.5 text-sm font-bold text-cs-navy transition hover:border-cs-navy">
                {label("register", "Register")}
              </Link>
            </div>
          </div>
        ) : (
        <>
        <div className="flex-1 space-y-4 divide-y divide-cs-border overflow-y-auto p-6">
          {items.length === 0 && <p className="text-center text-sm font-semibold text-cs-muted">{label("cart_empty")}</p>}
          {items.map((item) => (
            <div key={item.product_id} className="flex items-center gap-3.5 pt-4 first:pt-0">
              {item.image ? (
                <img src={item.image} alt={item.name} className="h-14 w-14 shrink-0 rounded-[0.75rem] border border-cs-border bg-white object-contain p-1" />
              ) : (
                <span className="h-14 w-14 shrink-0 rounded-[0.75rem] border border-cs-border bg-white" />
              )}
              <div className="min-w-0 flex-1">
                <h4 className="truncate text-xs font-bold text-cs-navy">{item.name}</h4>
                <span className="text-xs font-extrabold text-cs-red">{formatPrice(item.price * item.quantity)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => changeQty(item.product_id, item.quantity - 1)} aria-label={`Decrease ${item.name}`} className="h-6 w-6 rounded-full bg-cs-bg text-xs font-bold">-</button>
                <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                <button type="button" onClick={() => changeQty(item.product_id, item.quantity + 1)} aria-label={`Increase ${item.name}`} className="h-6 w-6 rounded-full bg-cs-bg text-xs font-bold">+</button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4 border-t border-cs-border bg-cs-bg p-6">
          <div className="flex items-center justify-between text-base font-extrabold text-cs-navy">
            <span>{label("cart_subtotal", "Subtotal:")}</span>
            <span className="text-xl text-cs-red">{formatPrice(subtotal)}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setCartOpen(false);
              router.push("/checkout");
            }}
            disabled={items.length === 0}
            className="w-full rounded-full bg-cs-red py-4 text-sm font-bold text-white shadow-xs transition hover:bg-cs-red-hover disabled:opacity-60"
          >
            {label("cart_checkout", "Proceed to Checkout")}
          </button>
        </div>
        </>
        )}
      </aside>
    </>
  );
}
