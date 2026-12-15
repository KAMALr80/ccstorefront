import { type ReactNode } from "react";
import { TopBar } from "@/components/cstore/TopBar";
import { Header } from "@/components/cstore/Header";
import { Footer } from "@/components/cstore/Footer";
import { CartDrawer } from "@/components/cstore/CartDrawer";
import { StoreStateProvider } from "@/components/cstore/StoreState";
import { MobileMenu } from "@/components/cstore/MobileMenu";
import { MobileTabBar } from "@/components/cstore/MobileTabBar";

/**
 * Storefront frame (Central C-Store design): top bar, sticky header + navigation, page, footer, cart drawer;
 * on phones and tablets also the slide-in menu, and on phones the bottom tab bar.
 */
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <StoreStateProvider>
      <div className="flex min-h-screen flex-col">
        <TopBar />
        <Header />
        {/* At least one screen tall so pages that load on the client don't show the footer first. */}
        <main className="min-h-svh flex-1">{children}</main>
        <Footer />
      </div>
      <CartDrawer />
      <MobileMenu />
      <MobileTabBar />
    </StoreStateProvider>
  );
}
