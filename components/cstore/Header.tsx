"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { useCategories } from "@/hooks/useCategories";
import { useWishlistCount } from "@/hooks/useWishlist";
import { CmsImage, formatPrice, useSiteHref } from "./site";
import { useStoreState } from "./StoreState";

/** Sticky header: logo, category search, account, wishlist and cart, with the navigation bar under it. */
export function Header() {
  const { site } = useSiteConfig();
  const { isAuthenticated, user } = useAuth();
  const { itemCount, subtotal } = useCart();
  const wishlistCount = useWishlistCount();
  const { data: categories = [] } = useCategories();
  const { query, setQuery, categoryId, setCategoryId, setCartOpen } = useStoreState();
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  // On the homepage the product sections filter as you type; the button scrolls to them.
  // Elsewhere the search opens the shop results.
  function submitSearch(event: FormEvent) {
    event.preventDefault();
    if (isHome) {
      document.getElementById("deals")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    router.push(categoryId !== "all" ? `/category/${categoryId}${params.size ? `?${params}` : ""}` : `/shop${params.size ? `?${params}` : ""}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-cs-border bg-white">
      <div className="container-1920 py-5">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          {/* Logo + mobile cart */}
          <div className="flex items-center justify-between">
            <Link href="/" className="group flex items-center focus:outline-none" aria-label={site.site_name || "Home"}>
              {site.logo_url && (
                <CmsImage
                  src={site.logo_url}
                  alt={site.site_name ?? ""}
                  width={site.logo_width}
                  height={site.logo_height}
                  sizes="240px"
                  loading="eager"
                  className="h-12 w-auto shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-14"
                />
              )}
            </Link>

            <button type="button" onClick={() => setCartOpen(true)} aria-label={`${site.cart_label ?? ""} (${itemCount})`} className="flex items-center gap-2.5 rounded-full border border-cs-border bg-cs-bg px-3.5 py-2 text-xs font-bold text-cs-navy lg:hidden">
              <i className="fa-solid fa-bag-shopping text-sm text-cs-red" />
              <span className="rounded-full bg-cs-red px-1.5 py-0.5 text-[10px] text-white">{itemCount}</span>
            </button>
          </div>

          {/* Search */}
          <div className="mx-auto w-full max-w-3xl flex-1">
            <form role="search" onSubmit={submitSearch} className="flex items-center rounded-full border border-cs-border bg-cs-bg p-1.5 transition focus-within:border-cs-navy focus-within:bg-white">
              <div className="hidden items-center border-r border-cs-border pl-4 pr-3 sm:flex">
                <select aria-label="Category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="cursor-pointer bg-transparent pr-2 text-xs font-semibold text-cs-navy focus:outline-none">
                  <option value="all">{site.search_all_label}</option>
                  {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
                </select>
              </div>
              <input
                type="text"
                aria-label={site.search_button_text || "Search"}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={site.search_placeholder}
                className="w-full bg-transparent px-4 py-2 text-sm text-cs-text placeholder:text-cs-muted focus:outline-none"
              />
              <button type="submit" className="flex shrink-0 items-center gap-2 rounded-full bg-cs-red px-6 py-2.5 text-sm font-bold text-white transition hover:bg-cs-red-hover">
                <i className="fa-solid fa-magnifying-glass text-xs" />
                <span className="hidden sm:inline">{site.search_button_text}</span>
              </button>
            </form>
          </div>

          {/* Account, wishlist, cart */}
          <div className="hidden shrink-0 items-center gap-6 lg:flex">
            <Link href={isAuthenticated ? "/account/profile" : "/login"} className="group flex items-center gap-3 text-left">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-cs-border bg-cs-bg text-cs-navy transition group-hover:bg-cs-navy group-hover:text-white">
                <i className="fa-regular fa-user text-base" />
              </div>
              <div className="leading-tight">
                <span className="block text-[11px] text-cs-muted">{isAuthenticated ? user?.name : site.login_text}</span>
                <span className="block text-sm font-bold text-cs-navy">{site.account_text}</span>
              </div>
            </Link>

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
                <span className="block text-sm font-extrabold text-cs-navy">{formatPrice(subtotal)}</span>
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
    <div className="border-t border-cs-border bg-white">
      <div className="container-1920 flex h-14 items-center justify-between">
        <div className="flex h-full items-center gap-8">
          <div ref={menuRef} className="group relative flex h-full items-center">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} className="flex items-center gap-3 rounded-full bg-cs-red px-6 py-2.5 text-sm font-bold text-white transition hover:bg-cs-red-hover">
              <i className="fa-solid fa-bars" />
              <span>{site.all_categories_label}</span>
              <i className="fa-solid fa-chevron-down ml-2 text-[10px]" />
            </button>

            <div className={`${menuOpen ? "block" : "hidden"} absolute left-0 top-full z-50 w-72 rounded-[1rem] border border-cs-border bg-white py-2.5 shadow-xl group-hover:block`}>
              <CategoryMenu onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>

          <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-semibold text-cs-text md:flex">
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
 * The "All Categories" menu: the live category tree from the backend. Each category opens its listing page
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
      {categories.map((category) => {
        const children = category.children ?? [];
        return (
          <div key={category.id} className="group/cat relative">
            <Link href={`/category/${category.id}`} onClick={onNavigate} className={row}>
              <i className={`${iconFor(category)} w-4 text-cs-navy`} />
              <span className="flex-1">{category.name}</span>
              {children.length > 0 && <i className="fa-solid fa-chevron-right text-[10px] text-cs-muted" />}
            </Link>
            {children.length > 0 && (
              <div className="invisible absolute left-full top-0 z-50 -ml-1 w-64 rounded-[1rem] border border-cs-border bg-white py-2.5 opacity-0 shadow-xl transition group-hover/cat:visible group-hover/cat:opacity-100">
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
