"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useLabel } from "./site";
import { useStoreState } from "./StoreState";

/**
 * Phone tab bar, fixed to the bottom of the screen (as in shopping apps): home, the category menu, search,
 * the cart and the account. Its height is --tabbar-height (theme.css), which the page and the cart bar leave free.
 */
export function MobileTabBar() {
  const { isAuthenticated } = useAuth();
  const { itemCount } = useCart();
  const { setMenuOpen, setCartOpen, cartOpen, menuOpen } = useStoreState();
  const label = useLabel();
  const pathname = usePathname();

  const accountHref = isAuthenticated ? "/account/profile" : "/login";
  const onAccount = ["/account", "/orders", "/login", "/register"].some((p) => pathname === p || pathname.startsWith(`${p}/`));

  function focusSearch() {
    setMenuOpen(false);
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.getElementById("site-search")?.focus({ preventScroll: true });
  }

  return (
    <nav
      aria-label={label("tabbar", "Quick links")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-cs-border bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(15,23,42,0.06)] backdrop-blur-md md:hidden"
    >
      <div className="grid h-[60px] grid-cols-5">
        <Tab href="/" icon="fa-solid fa-house" text={label("tab_home", "Home")} active={pathname === "/" && !menuOpen && !cartOpen} />
        <Tab onClick={() => setMenuOpen(true)} icon="fa-solid fa-table-cells-large" text={label("tab_categories", "Categories")} active={menuOpen} />
        <Tab onClick={focusSearch} icon="fa-solid fa-magnifying-glass" text={label("tab_search", "Search")} />
        <Tab onClick={() => setCartOpen(true)} icon="fa-solid fa-bag-shopping" text={label("tab_cart", "Cart")} active={cartOpen} badge={itemCount} />
        <Tab href={accountHref} icon="fa-regular fa-user" text={label("tab_account", "Account")} active={onAccount && !menuOpen && !cartOpen} />
      </div>
    </nav>
  );
}

function Tab({ href, onClick, icon, text, active = false, badge }: { href?: string; onClick?: () => void; icon: string; text: string; active?: boolean; badge?: number }) {
  const body: ReactNode = (
    <>
      <span className="relative">
        <i className={`${icon} text-[17px]`} aria-hidden="true" />
        {badge !== undefined && badge > 0 && (
          <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cs-red px-1 text-[9px] font-bold leading-none text-white">{badge > 99 ? "99+" : badge}</span>
        )}
      </span>
      <span className="max-w-full truncate px-1 text-[10.5px] font-semibold">{text}</span>
      <span className={`absolute top-0 h-[3px] w-8 rounded-b-full bg-cs-red transition-opacity ${active ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
    </>
  );
  const className = `relative flex flex-col items-center justify-center gap-1 transition ${active ? "text-cs-red" : "text-cs-muted active:text-cs-navy"}`;
  return href ? (
    <Link href={href} aria-current={active ? "page" : undefined} className={className}>{body}</Link>
  ) : (
    <button type="button" onClick={onClick} aria-pressed={active} className={className}>{body}</button>
  );
}
