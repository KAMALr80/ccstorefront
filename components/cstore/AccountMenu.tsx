"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { useWishlistCount } from "@/hooks/useWishlist";
import { useLabel } from "./site";

/** Pages that need an account; signing out on one of them goes back to the homepage. */
const PRIVATE_PATHS = ["/account", "/orders", "/wishlist", "/compare", "/checkout"];
const isPrivatePath = (path: string) => PRIVATE_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

export const ACCOUNT_LINKS = [
  { key: "account_menu_profile", label: "Edit Profile", href: "/account/profile", icon: "fa-regular fa-user" },
  { key: "account_menu_addresses", label: "Manage Addresses", href: "/account/addresses", icon: "fa-solid fa-location-dot" },
  { key: "account_menu_password", label: "Change Password", href: "/account/password", icon: "fa-solid fa-key" },
  { key: "account_menu_orders", label: "Your Orders", href: "/orders", icon: "fa-solid fa-box" },
  { key: "account_menu_wishlist", label: "Wishlist", href: "/wishlist", icon: "fa-regular fa-heart" },
  { key: "account_menu_compare", label: "Compare Products", href: "/compare", icon: "fa-solid fa-code-compare" },
] as const;

/**
 * Sign out. On a private page it leaves the page first and signs out once it is gone, so the page does not send
 * the visitor to the login page.
 */
export function useSignOut() {
  const { logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!signingOut || isPrivatePath(pathname)) return;
    void logout().finally(() => setSigningOut(false));
  }, [signingOut, pathname, logout]);

  const signOut = useCallback(() => {
    if (isPrivatePath(pathname)) router.push("/");
    setSigningOut(true);
  }, [pathname, router]);

  return { signOut, signingOut };
}

/**
 * The header's account control. Signed out: a link to the login page. Signed in: a button that opens the
 * account menu (profile, addresses, password, orders, wishlist, compare, sign out).
 * `compact` is the icon-only version used on phones and tablets.
 */
export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { site } = useSiteConfig();
  const { isAuthenticated, user } = useAuth();
  const wishlistCount = useWishlistCount();
  const label = useLabel();
  const pathname = usePathname();
  const { signOut: startSignOut, signingOut } = useSignOut();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Close on a click outside, on Escape (focus goes back to the button) and when the page changes.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const [openedOn, setOpenedOn] = useState(pathname);
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    if (open) setOpen(false);
  }

  const iconCircle = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cs-border bg-cs-bg text-cs-navy transition group-hover:bg-cs-navy group-hover:text-white";

  if (!isAuthenticated) {
    return compact ? (
      <Link href="/login" aria-label={site.account_text ?? "My Account"} className="group">
        <span className={`${iconCircle} h-9 w-9`}>
          <i className="fa-regular fa-user text-sm" />
        </span>
      </Link>
    ) : (
      <Link href="/login" className="group flex items-center gap-3 text-left">
        <span className={iconCircle}>
          <i className="fa-regular fa-user text-base" />
        </span>
        <span className="leading-tight">
          <span className="block text-[11px] text-cs-muted">{site.login_text}</span>
          <span className="block text-sm font-bold text-cs-navy">{site.account_text}</span>
        </span>
      </Link>
    );
  }

  function signOut() {
    setOpen(false);
    startSignOut();
  }

  function openWithKeyboard(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    setOpen(true);
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus());
  }

  // Arrow keys move between the menu entries.
  function onMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const entries = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]"));
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const next = event.key === "ArrowDown" ? (index + 1) % entries.length : (index - 1 + entries.length) % entries.length;
    entries[next]?.focus();
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={openWithKeyboard}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={compact ? site.account_text ?? "My Account" : undefined}
        className="group flex items-center gap-3 text-left"
      >
        <span className={compact ? `${iconCircle} h-9 w-9` : iconCircle}>
          <i className={`fa-regular fa-user ${compact ? "text-sm" : "text-base"}`} />
        </span>
        {!compact && (
          <span className="leading-tight">
            <span className="block max-w-[150px] truncate text-[11px] text-cs-muted">{user?.name}</span>
            <span className="flex items-center gap-1.5 text-sm font-bold text-cs-navy">
              {site.account_text}
              <i className={`fa-solid fa-chevron-down text-[9px] text-cs-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
            </span>
          </span>
        )}
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={site.account_text ?? "My Account"}
          onKeyDown={onMenuKeyDown}
          className={`absolute top-full z-50 mt-3 w-64 overflow-hidden rounded-[1rem] border border-cs-border bg-white shadow-xl ${compact ? "right-0" : "left-0"}`}
        >
          <div className="border-b border-cs-border px-5 py-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-cs-muted">{label("account_menu_heading", "Account")}</p>
            <p className="mt-1 truncate text-sm font-bold text-cs-navy">{user?.name}</p>
            <p className="truncate text-xs text-cs-muted">{user?.email}</p>
          </div>

          <div className="py-2">
            {ACCOUNT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`flex items-center gap-3 px-5 py-2.5 text-sm font-semibold transition hover:bg-cs-bg hover:text-cs-red focus:bg-cs-bg focus:text-cs-red focus:outline-none ${isActive(item.href) ? "text-cs-red" : "text-cs-text"}`}
              >
                <i className={`${item.icon} w-4 text-center text-[13px] text-cs-muted`} aria-hidden="true" />
                <span className="flex-1">{label(item.key, item.label)}</span>
                {item.href === "/wishlist" && wishlistCount > 0 && (
                  <span className="rounded-full bg-cs-bg px-2 py-0.5 text-[10px] font-bold text-cs-navy">{wishlistCount}</span>
                )}
              </Link>
            ))}
          </div>

          <div className="border-t border-cs-border py-2">
            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              disabled={signingOut}
              className="flex w-full items-center gap-3 px-5 py-2.5 text-left text-sm font-semibold text-cs-red transition hover:bg-cs-red/5 focus:bg-cs-red/5 focus:outline-none"
            >
              <i className="fa-solid fa-arrow-right-from-bracket w-4 text-center text-[13px]" aria-hidden="true" />
              {label("account_menu_sign_out", "Sign Out")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
