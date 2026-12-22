"use client";

import { Suspense } from "react";
import { BrowseLayout } from "@/components/browse/BrowseLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { useSiteConfig } from "@/context/SiteConfigContext";

function SaleInner() {
  const { site } = useSiteConfig();
  // Banner text and on/off switch: Admin → Homepage → Sale banner.
  const showBanner = site.sale_banner_enabled && (site.sale_banner_title || site.sale_banner_text);
  return (
    <div>
      {showBanner && (
        <div className="bg-destructive text-white px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-2">
          {site.sale_banner_title && <span className="text-[11px] tracking-[0.12em] uppercase font-semibold">{site.sale_banner_title}</span>}
          {site.sale_banner_text && <span className="text-[10px] tracking-[0.08em] uppercase text-white/80">{site.sale_banner_text}</span>}
        </div>
      )}

      <BrowseLayout
        crumbs={[{ label: "Sale" }]}
        title="Sale & clearance"
        saleOnly
        showDiscountPct
      />
    </div>
  );
}

export default function SalePage() {
  return (
    <Suspense fallback={<PageHeader crumbs={[{ label: "Sale" }]} title="Sale & clearance" />}>
      <SaleInner />
    </Suspense>
  );
}
