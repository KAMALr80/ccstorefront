"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Shared storefront state:
 * - the header search (text + category), kept while moving between pages.
 * - whether the slide-over cart and the phone/tablet menu are open.
 */
interface StoreState {
  query: string;
  setQuery: (value: string) => void;
  categoryId: string;
  setCategoryId: (value: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

const StoreStateContext = createContext<StoreState | null>(null);

export function StoreStateProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const value = useMemo(
    () => ({ query, setQuery, categoryId, setCategoryId, cartOpen, setCartOpen, menuOpen, setMenuOpen }),
    [query, categoryId, cartOpen, menuOpen],
  );
  return <StoreStateContext.Provider value={value}>{children}</StoreStateContext.Provider>;
}

export function useStoreState(): StoreState {
  const context = useContext(StoreStateContext);
  if (!context) throw new Error("useStoreState must be used within StoreStateProvider");
  return context;
}
