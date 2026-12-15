"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type MouseEvent, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLabel } from "@/components/cstore/site";
import { cn } from "@/lib/utils";

/** The login page, set to bring the buyer back to the page they are on once signed in. */
function loginHrefForHere(): string {
  return `/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`;
}

/** "Login to Buy": shown to signed-out visitors wherever a buyer would add to the cart. */
export function LoginToBuy({ className }: { className?: string }) {
  const label = useLabel();
  const router = useRouter();
  // The current address is only known in the browser, so it is added when clicked.
  const goToLogin = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    router.push(loginHrefForHere());
  };
  return (
    <Link
      href="/login"
      onClick={goToLogin}
      className={cn(
        "flex w-full items-center justify-center rounded-full border border-cs-navy/15 bg-cs-navy/5 px-4 py-2.5 text-[13px] font-bold text-cs-navy no-underline transition-colors hover:border-cs-red hover:bg-cs-red hover:text-white",
        className,
      )}
    >
      {label("login_to_buy", "Login to Buy")}
    </Link>
  );
}

interface BuyGateProps {
  children: ReactNode;
  /** What signed-out visitors see instead; the "Login to Buy" button by default. */
  fallback?: ReactNode;
  /** Classes of the placeholder shown while the account is still loading (keeps the layout steady). */
  placeholderClassName?: string;
}

/**
 * Buying (quantity steppers, "Add", "Add to cart") is for signed-in buyers only. Signed-out visitors get
 * "Login to Buy" instead, which brings them back to this page after login.
 */
export function BuyGate({ children, fallback, placeholderClassName = "h-10 w-full" }: BuyGateProps) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <span className={cn("block animate-pulse rounded-full bg-cs-bg", placeholderClassName)} aria-hidden="true" />;
  }
  if (!isAuthenticated) return <>{fallback ?? <LoginToBuy />}</>;
  return <>{children}</>;
}
