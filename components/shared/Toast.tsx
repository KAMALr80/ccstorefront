"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastApi {
  show: (message: string, tone?: ToastTone) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/** How long a toast stays; errors stay longer so they can be read. */
const DURATION_MS: Record<ToastTone, number> = { success: 3000, info: 4000, error: 7000 };
/** At most this many toasts are visible; older ones make room. */
const MAX_VISIBLE = 3;

/** Font Awesome icon per tone (navy pill toast of the storefront design). */
const TONE_ICON: Record<ToastTone, string> = {
  success: "fa-solid fa-circle-check text-[#34d399]",
  error: "fa-solid fa-circle-xmark text-[#f87171]",
  info: "fa-solid fa-circle-info text-[#7dd3fc]",
};

/**
 * Site-wide toast notifications (cart confirmations, errors). Rendered in a polite live region so screen readers
 * announce them; errors use role="alert". Toasts sit below the sticky header area and never cover the cart bar.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer !== undefined) window.clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const text = message.trim();
      if (!text) return;
      const id = nextId.current++;
      // The same message twice in a row (double click) replaces the older one instead of stacking.
      setToasts((current) => [...current.filter((toast) => toast.message !== text), { id, tone, message: text }].slice(-MAX_VISIBLE));
      timers.current.set(id, window.setTimeout(() => dismiss(id), DURATION_MS[tone]));
    },
    [dismiss]
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (message) => show(message, "success"),
      error: (message) => show(message, "error"),
      info: (message) => show(message, "info"),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div data-toast-region aria-live="polite" aria-atomic="false" style={{ bottom: "calc(var(--tabbar-height, 0px) + var(--cart-bar-height, 0px) + 1rem)" }} className="pointer-events-none fixed right-4 z-[80] sm:right-6 flex flex-col items-end gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            onClick={() => dismiss(toast.id)}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-cs-navy px-5 py-3.5 text-xs font-bold text-white shadow-lg"
          >
            <i className={TONE_ICON[toast.tone]} aria-hidden="true" />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
