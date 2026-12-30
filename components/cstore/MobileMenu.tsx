"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { useCategories } from "@/hooks/useCategories";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useWishlistCount } from "@/hooks/useWishlist";
import { menuCategories } from "@/lib/categoryMenu";
import { ACCOUNT_LINKS, useSignOut } from "./AccountMenu";
import { CmsImage, useLabel, useSiteHref } from "./site";
import { useStoreState } from "./StoreState";

/**
 * Phone and tablet menu: slides in from the left. The account, the main links, the category tree (each
 * category opens its listing; the arrow shows its sub-categories) and the help links, all from the admin.
 */
export function MobileMenu() {
  const { menuOpen, setMenuOpen } = useStoreState();
  const pathname = usePathname();

  // A new page closes the menu.
  const [openedOn, setOpenedOn] = useState(pathname);
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    if (menuOpen) setMenuOpen(false);
  }

  // The page behind does not scroll while the menu is open.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <div className="lg:hidden">
      <div
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-[#0f172a]/45 backdrop-blur-[2px] transition-opacity duration-300 ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      {menuOpen ? <Panel onClose={() => setMenuOpen(false)} /> : <div className="fixed inset-y-0 left-0 z-[60] w-[88%] max-w-sm -translate-x-full" aria-hidden="true" />}
    </div>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const { site } = useSiteConfig();
  const { isAuthenticated, user } = useAuth();
  const { signOut, signingOut } = useSignOut();
  const wishlistCount = useWishlistCount();
  const { data: categories = [], isLoading } = useCategories();
  const label = useLabel();
  const href = useSiteHref();
  const pathname = usePathname();
  const trapRef = useFocusTrap<HTMLElement>({ onEscape: onClose, initialFocus: "[data-menu-close]" });
  const [expanded, setExpanded] = useState<number | null>(null);
  const [shown, setShown] = useState(false);

  // Slide in on the next frame, so the transition runs.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const isActive = (url: string) => !url.startsWith("#") && (pathname === url || (url !== "/" && pathname.startsWith(`${url}/`)));
  const heading = "px-5 pb-2 pt-5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-cs-muted";
  const row = "flex items-center gap-3 px-5 py-3 text-[14px] font-semibold transition active:bg-cs-bg";
  const initials = (user?.name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const extras = (site.all_categories ?? []).filter((entry) => !entry.category_id);
  const iconFor = (category: { id: number; icon?: string | null }) =>
    (site.all_categories ?? []).find((entry) => entry.category_id === category.id)?.icon || category.icon || "fa-solid fa-tag";

  return (
    <aside
      ref={trapRef}
      role="dialog"
      aria-modal="true"
      aria-label={label("menu", "Menu")}
      className={`fixed inset-y-0 left-0 z-[60] flex w-[88%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${shown ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div className="flex items-center justify-between border-b border-cs-border px-5 py-4">
        <Link href="/" onClick={onClose} aria-label={site.site_name || "Home"}>
          {site.logo_url && <CmsImage src={site.logo_url} alt={site.site_name ?? ""} width={site.logo_width} height={site.logo_height} sizes="160px" className="h-10 w-auto object-contain" />}
        </Link>
        <button type="button" data-menu-close onClick={onClose} aria-label={label("close", "Close")} className="flex h-9 w-9 items-center justify-center rounded-full bg-cs-bg text-cs-navy transition hover:bg-cs-border">
          <i className="fa-solid fa-xmark" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
        {/* Account */}
        <div className="px-5 pt-5">
          {isAuthenticated ? (
            <div className="flex items-center gap-3 rounded-[1rem] bg-cs-navy p-4 text-white">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-extrabold">{initials || <i className="fa-regular fa-user" />}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{user?.name}</span>
                <span className="block truncate text-xs text-white/70">{user?.email}</span>
              </span>
            </div>
          ) : (
            <div className="rounded-[1rem] bg-cs-navy p-4 text-white">
              <p className="text-sm font-bold">{label("menu_welcome", "Welcome to {name}", { name: site.site_name ?? "" })}</p>
              <p className="mt-0.5 text-xs text-white/70">{label("menu_welcome_text", "Sign in to see wholesale prices and order.")}</p>
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Link href="/login" onClick={onClose} className="rounded-full bg-cs-red py-2.5 text-center text-[13px] font-bold transition hover:bg-cs-red-hover">
                  {site.login_text || label("login", "Login")}
                </Link>
                <Link href="/register" onClick={onClose} className="rounded-full border border-white/25 py-2.5 text-center text-[13px] font-bold transition hover:bg-white/10">
                  {label("register", "Register")}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Main links */}
        {(site.nav_links ?? []).length > 0 && (
          <nav aria-label="Main">
            <p className={heading}>{label("menu_shop", "Shop")}</p>
            {(site.nav_links ?? []).map((link, index) => (
              <Link key={`${link.label}-${index}`} href={href(link.url)} onClick={onClose} className={`${row} ${isActive(link.url) ? "text-cs-red" : "text-cs-navy"}`}>
                <span className="flex-1">{link.label}</span>
                <i className="fa-solid fa-chevron-right text-[10px] text-cs-muted" aria-hidden="true" />
              </Link>
            ))}
          </nav>
        )}

        {/* Categories */}
        <div>
          <p className={heading}>{site.all_categories_label || label("categories", "Categories")}</p>
          {isLoading && categories.length === 0 && <div className="mx-5 h-10 animate-pulse rounded-[0.75rem] bg-cs-bg" />}
          {menuCategories(categories, site).map((category) => {
            const children = category.children ?? [];
            const isOpen = expanded === category.id;
            return (
              <div key={category.id}>
                <div className="flex items-center">
                  <Link href={`/category/${category.id}`} onClick={onClose} className={`${row} min-w-0 flex-1 pr-2 ${isActive(`/category/${category.id}`) ? "text-cs-red" : "text-cs-text"}`}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cs-bg text-[13px] text-cs-navy">
                      <i className={iconFor(category)} />
                    </span>
                    <span className="truncate">{category.name}</span>
                  </Link>
                  {children.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : category.id)}
                      aria-expanded={isOpen}
                      aria-label={`${category.name}: ${label("menu_subcategories", "sub-categories")}`}
                      className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-cs-muted transition hover:bg-cs-bg"
                    >
                      <i className={`fa-solid fa-chevron-down text-[11px] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
                {isOpen && (
                  <div className="mx-5 mb-2 rounded-[0.75rem] bg-cs-bg py-1">
                    {children.map((child) => (
                      <Link key={child.id} href={`/category/${child.id}`} onClick={onClose} className="block px-4 py-2.5 text-[13px] font-medium text-cs-text transition hover:text-cs-red">
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {extras.map((link, index) => (
            <Link key={`${link.label}-${index}`} href={href(link.url)} onClick={onClose} className={`${row} text-cs-text`}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cs-bg text-[13px] text-cs-navy">
                <i className={link.icon || "fa-solid fa-tag"} />
              </span>
              {link.label}
            </Link>
          ))}
          <Link href="/shop" onClick={onClose} className={`${row} text-cs-red`}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cs-red/10 text-[13px]">
              <i className="fa-solid fa-store" />
            </span>
            {site.labels?.view_all_products || "View all products"}
          </Link>
        </div>

        {/* Account pages */}
        {isAuthenticated && (
          <div>
            <p className={heading}>{label("account_menu_heading", "Account")}</p>
            {ACCOUNT_LINKS.map((item) => (
              <Link key={item.href} href={item.href} onClick={onClose} className={`${row} ${isActive(item.href) ? "text-cs-red" : "text-cs-text"}`}>
                <i className={`${item.icon} w-5 text-center text-[14px] text-cs-muted`} aria-hidden="true" />
                <span className="flex-1">{label(item.key, item.label)}</span>
                {item.href === "/wishlist" && wishlistCount > 0 && <span className="rounded-full bg-cs-bg px-2 py-0.5 text-[10px] font-bold text-cs-navy">{wishlistCount}</span>}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                onClose();
                signOut();
              }}
              disabled={signingOut}
              className={`${row} w-full text-left text-cs-red`}
            >
              <i className="fa-solid fa-arrow-right-from-bracket w-5 text-center text-[14px]" aria-hidden="true" />
              {label("account_menu_sign_out", "Sign Out")}
            </button>
          </div>
        )}

        {/* Help */}
        {((site.top_links ?? []).length > 0 || (site.utility_links ?? []).length > 0 || site.phone) && (
          <div>
            <p className={heading}>{label("menu_help", "Help")}</p>
            {[...(site.top_links ?? []), ...(site.utility_links ?? [])].map((link, index) => (
              <Link key={`${link.label}-${index}`} href={href(link.url)} onClick={onClose} className={`${row} text-cs-text`}>
                <i className={`${"icon" in link && link.icon ? link.icon : "fa-solid fa-circle-info"} w-5 text-center text-[14px] text-cs-muted`} aria-hidden="true" />
                {link.label}
              </Link>
            ))}
            {site.phone && (
              <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="mx-5 mt-3 flex items-center gap-3 rounded-[1rem] border border-cs-border p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cs-red/10 text-cs-red">
                  <i className="fa-solid fa-phone" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[11px] text-cs-muted">{site.helpline_label}</span>
                  <span className="block text-sm font-extrabold text-cs-navy">{site.phone}</span>
                </span>
              </a>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
