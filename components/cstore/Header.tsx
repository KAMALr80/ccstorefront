"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { useCategories } from "@/hooks/useCategories";
import { useWishlistCount } from "@/hooks/useWishlist";
import { menuCategories } from "@/lib/categoryMenu";
import { CmsImage, formatPrice, useLabel, useSiteHref } from "./site";
import { useStoreState } from "./StoreState";
import { AccountMenu } from "./AccountMenu";
import { LiveSearch } from "./LiveSearch";

/**
 * Sticky header: logo, live search, account, wishlist and cart, with the navigation bar under it (wide screens).
 * Phones and tablets get a menu button instead of the navigation bar (see MobileMenu).
 */
export function Header() {
  const { site } = useSiteConfig();
  const { isAuthenticated } = useAuth();
  const { itemCount, subtotal } = useCart();
  const label = useLabel();
  const wishlistCount = useWishlistCount();
  const { setCartOpen, menuOpen, setMenuOpen } = useStoreState();

  return (
    <header className="sticky top-0 z-40 border-b border-cs-border bg-white">
      <div className="container-1920 py-3 sm:py-4 lg:py-5">
        <div className="flex flex-col justify-between gap-3 sm:gap-4 lg:flex-row lg:items-center lg:gap-5">
          {/* Menu button (phones and tablets), logo; account and cart on the right below lg. */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={site.all_categories_label || "Menu"}
                aria-expanded={menuOpen}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cs-border bg-cs-bg text-cs-navy transition hover:bg-cs-navy hover:text-white lg:hidden"
              >
                <i className="fa-solid fa-bars-staggered text-[15px]" />
              </button>
              <Link href="/" className="group flex items-center focus:outline-none" aria-label={site.site_name || "Home"}>
                {site.logo_url && (
                  <CmsImage
                    src={site.logo_url}
                    alt={site.site_name ?? ""}
                    width={site.logo_width}
                    height={site.logo_height}
                    sizes="240px"
                    loading="eager"
                    className="h-10 w-auto shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-12 lg:h-14"
                  />
                )}
              </Link>
            </div>

            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="hidden md:block">
                <AccountMenu compact />
              </div>
              <Link href={isAuthenticated ? "/wishlist" : "/login"} aria-label={`Wishlist (${wishlistCount})`} className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-cs-border bg-cs-bg text-cs-navy sm:flex">
                <i className="fa-regular fa-heart text-[15px]" />
                {wishlistCount > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-cs-navy px-1 text-[9px] font-bold text-white">{wishlistCount}</span>}
              </Link>
              <button type="button" onClick={() => setCartOpen(true)} aria-label={`${site.cart_label ?? ""} (${itemCount})`} className="relative flex h-10 w-10 items-center justify-center rounded-full bg-cs-red text-white shadow-xs transition hover:bg-cs-red-hover">
                <i className="fa-solid fa-bag-shopping text-[15px]" />
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-cs-navy px-1 text-[9px] font-bold text-white">{itemCount}</span>
              </button>
            </div>
          </div>

          {/* Search, with live results under it */}
          <div className="mx-auto w-full max-w-3xl flex-1">
            <LiveSearch withCategory inputId="site-search" />
          </div>

          {/* Account, wishlist, cart */}
          <div className="hidden shrink-0 items-center gap-6 lg:flex">
            <AccountMenu />

            <Link href={isAuthenticated ? "/wishlist" : "/login"} aria-label={`Wishlist (${wishlistCount})`} className="relative flex h-11 w-11 items-center justify-center rounded-full border border-cs-border bg-cs-bg text-cs-navy transition hover:bg-cs-navy hover:text-white">
              <i className="fa-regular fa-heart text-base" />
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-cs-navy text-[10px] font-bold text-white">{wishlistCount}</span>
            </Link>

            <button type="button" onClick={() => setCartOpen(true)} className="group flex items-center gap-3 text-left">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-cs-red text-white shadow-xs transition group-hover:bg-cs-red-hover">
                <i className="fa-solid fa-bag-shopping text-base" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-cs-navy text-[10px] font-bold text-white">{itemCount}</span>
              </div>
              <div className="leading-tight">
                <span className="block text-[11px] text-cs-muted">{site.cart_label}</span>
                <span className="block text-sm font-extrabold text-cs-navy">{isAuthenticated ? formatPrice(subtotal) : label("cart_guest_hint", "Sign in to order")}</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <NavigationBar />
    </header>
  );
}

function NavigationBar() {
  const { site } = useSiteConfig();
  const href = useSiteHref();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const promo = site.nav_promo;

  // Tap/click opens the category menu too (touch screens have no hover); outside click or Escape closes it.
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menuOpen]);

  return (
    <div className="hidden border-t border-cs-border bg-white lg:block">
      <div className="container-1920 flex h-14 items-center justify-between gap-4">
        <div className="flex h-full min-w-0 flex-1 items-center gap-4 lg:gap-8">
          <div ref={menuRef} className="group relative flex h-full shrink-0 items-center">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} className="flex items-center gap-2.5 whitespace-nowrap rounded-full bg-cs-red px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-cs-red-hover sm:gap-3 sm:px-6 sm:text-sm">
              <i className="fa-solid fa-bars" />
              <span>{site.all_categories_label}</span>
              <i className="fa-solid fa-chevron-down ml-0.5 text-[10px] sm:ml-2" />
            </button>

            <div className={`${menuOpen ? "block" : "hidden"} absolute left-0 top-full z-50 max-h-[70vh] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-[1rem] border border-cs-border bg-white py-2.5 shadow-xl lg:max-h-none lg:overflow-visible lg:group-hover:block`}>
              <CategoryMenu onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>

          {/* Phones and tablets swipe the links sideways; from lg they sit in one row as before. */}
          <nav aria-label="Main" className="category-track -mr-4 flex h-full min-w-0 flex-1 items-center gap-5 overflow-x-auto whitespace-nowrap pr-4 text-[13px] font-semibold text-cs-text sm:text-sm lg:mr-0 lg:gap-7 lg:overflow-visible lg:pr-0">
            {(site.nav_links ?? []).map((link, index) => {
              const active = !link.url.startsWith("#") && link.url === pathname;
              return (
                <Link key={`${link.label}-${index}`} href={href(link.url)} className={active ? "font-bold text-cs-red" : "transition hover:text-cs-red"}>
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {promo && (promo.label || promo.highlight) && (
          <div className="hidden items-center gap-2 text-sm font-semibold text-cs-navy xl:flex">
            {promo.icon && <i className={`${promo.icon} text-cs-red`} />}
            <span>{promo.label} <strong className="text-cs-red">{promo.highlight}</strong></span>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The "All Categories" menu: a few categories of the live tree (see menuCategories); /shop lists them all. Each category opens its listing page
 * (/category/{id}, the shop filtered to that category); hovering a category shows its sub-categories.
 * Icons are set on each category in the admin (an all_categories entry with a category_id can override one);
 * all_categories entries without a category_id are shown as extra links under the tree.
 */
function CategoryMenu({ onNavigate }: { onNavigate: () => void }) {
  const { site } = useSiteConfig();
  const href = useSiteHref();
  const { data: categories = [], isLoading } = useCategories();
  const entries = site.all_categories ?? [];
  const iconFor = (category: { id: number; icon?: string | null }) =>
    entries.find((entry) => entry.category_id === category.id)?.icon || category.icon || "fa-solid fa-tag";
  const extras = entries.filter((entry) => !entry.category_id);
  const row = "flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-cs-text transition hover:bg-cs-bg hover:text-cs-red";

  return (
    <>
      {isLoading && categories.length === 0 && <div className="px-5 py-2.5 text-sm text-cs-muted">…</div>}
      {menuCategories(categories, site).map((category) => {
        const children = category.children ?? [];
        return (
          <div key={category.id} className="group/cat relative">
            <Link href={`/category/${category.id}`} onClick={onNavigate} className={row}>
              <i className={`${iconFor(category)} w-4 text-cs-navy`} />
              <span className="flex-1">{category.name}</span>
              {children.length > 0 && <i className="fa-solid fa-chevron-right text-[10px] text-cs-muted" />}
            </Link>
            {children.length > 0 && (
              <div className="invisible absolute left-full top-0 z-50 -ml-1 max-h-[60vh] w-64 overflow-y-auto overscroll-contain max-lg:hidden rounded-[1rem] border border-cs-border bg-white py-2.5 opacity-0 shadow-xl transition group-hover/cat:visible group-hover/cat:opacity-100">
                <Link href={`/category/${category.id}`} onClick={onNavigate} className="block px-5 py-2 text-xs font-bold uppercase tracking-wider text-cs-red hover:underline">
                  {category.name}
                </Link>
                {children.map((child) => (
                  <Link key={child.id} href={`/category/${child.id}`} onClick={onNavigate} className={row}>
                    <i className={`${iconFor(child)} w-4 text-cs-navy`} />
                    {child.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
      {extras.map((link, index) => (
        <Link key={`${link.label}-${index}`} href={href(link.url)} onClick={onNavigate} className={row}>
          {link.icon && <i className={`${link.icon} w-4 text-cs-navy`} />} {link.label}
        </Link>
      ))}
      <div className="mx-5 my-1.5 border-t border-cs-border" />
      <Link href="/shop" onClick={onNavigate} className="flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-cs-red transition hover:bg-cs-bg">
        <i className="fa-solid fa-store w-4" /> {site.labels?.view_all_products || "View all products"}
      </Link>
    </>
  );
}
