"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Shared storefront state:
 * - the header search (text + category). On the homepage the product sections filter themselves as you type.
 * - whether the slide-over cart is open.
 */
interface StoreState {
  query: string;
  setQuery: (value: string) => void;
  categoryId: string;
  setCategoryId: (value: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

const StoreStateContext = createContext<StoreState | null>(null);

export function StoreStateProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [cartOpen, setCartOpen] = useState(false);
  const value = useMemo(() => ({ query, setQuery, categoryId, setCategoryId, cartOpen, setCartOpen }), [query, categoryId, cartOpen]);
  return <StoreStateContext.Provider value={value}>{children}</StoreStateContext.Provider>;
}

export function useStoreState(): StoreState {
  const context = useContext(StoreStateContext);
  if (!context) throw new Error("useStoreState must be used within StoreStateProvider");
  return context;
}
