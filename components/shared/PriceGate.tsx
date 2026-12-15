"use client";

import { Lock } from "lucide-react";
import { type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLabel } from "@/components/cstore/site";

interface PriceGateProps {
  pricesVisible: boolean;
  children: ReactNode;
}

export function PriceGate({ pricesVisible, children }: PriceGateProps) {
  const { isAuthenticated, isApproved, isLoading } = useAuth();
  const label = useLabel();

  if (!pricesVisible) {
    // Server-rendered pages carry the guest copy (no prices). While the account is still loading, or for an
    // approved buyer whose priced copy is on its way, show a neutral placeholder instead of a sign-in prompt.
    if (isLoading || (isAuthenticated && isApproved)) {
      return (
        <span className="inline-block h-4 w-14 animate-pulse rounded-sm bg-muted align-middle" aria-label="Loading price" />
      );
    }
    if (isAuthenticated && !isApproved) {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
          <Lock size={11} />
          Pending approval
        </span>
      );
    }
    // The way in is the "Login to Buy" button next to this (see BuyGate); here it is only a note.
    return (
      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-cs-muted sm:whitespace-nowrap sm:text-[12.5px]">
        <Lock size={12} className="shrink-0" />
        {label("login_to_see_prices", "Login to see prices")}
      </span>
    );
  }

  return <>{children}</>;
}
