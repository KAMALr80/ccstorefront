import type { ReactNode } from "react";
import type { StockStatus } from "@/hooks/useProducts";

interface StockDotProps {
  inStock: boolean;
  /** Exact units; only sent to buyers who can see prices (null for everyone else). */
  stockQuantity: number | null;
  /** In / low / out of stock, sent to everyone; used when the quantity is not known. */
  stockStatus?: StockStatus | null;
  /** Adds "in stock" after the number. Off in tables whose column is already headed "Stock". */
  showUnit?: boolean;
}

const LOW = "#FF6B1A"; // orange — low stock
const MEDIUM = "#C8951A"; // amber — medium stock
const HEALTHY = "#1F8A3A"; // green — healthy stock

function Dot({ color, children, muted = false }: { color: string; children: ReactNode; muted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] ${muted ? "text-muted-foreground" : "text-foreground"}`}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}

export function StockDot({ inStock, stockQuantity, stockStatus, showUnit = true }: StockDotProps) {
  if (!inStock || stockStatus === "out_of_stock") {
    return <Dot color="var(--muted-foreground)" muted>Out of stock</Dot>;
  }

  // Visitors and accounts without prices: only whether it is in stock.
  if (stockQuantity === null) {
    return stockStatus === "low_stock" ? <Dot color={LOW}>Low stock</Dot> : <Dot color="#059669" muted>In stock</Dot>;
  }

  const color = stockQuantity < 100 ? LOW : stockQuantity < 400 ? MEDIUM : HEALTHY;
  return (
    <Dot color={color}>
      {stockQuantity.toLocaleString()}
      {showUnit && " in stock"}
    </Dot>
  );
}
