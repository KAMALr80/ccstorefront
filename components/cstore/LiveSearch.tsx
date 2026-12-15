"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { useCategories } from "@/hooks/useCategories";
import { useProducts } from "@/hooks/useProducts";
import { imageVariant } from "@/lib/imageVariants";
import { CmsImage, formatPrice, useLabel } from "./site";
import { useStoreState } from "./StoreState";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;
const SUGGESTIONS = 6;

/** The text as it was a moment ago: the catalogue is asked once the visitor pauses typing, not on every key. */
function useDebounced(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/**
 * The header search, on every page. Results appear under the box as you type (name, SKU or barcode); a result
 * opens its product, and Enter or "View all results" opens the full results list (the shop, or the chosen
 * category). Arrow keys move through the results and Escape closes them.
 * `withCategory` adds the category picker (wide screens).
 */
export function LiveSearch({ withCategory = false, inputId }: { withCategory?: boolean; inputId?: string }) {
  const { site } = useSiteConfig();
  const label = useLabel();
  const router = useRouter();
  const pathname = usePathname();
  const { data: categories = [] } = useCategories();
  const { query, setQuery, categoryId, setCategoryId } = useStoreState();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const term = useDebounced(query.trim(), DEBOUNCE_MS);
  const enabled = term.length >= MIN_CHARS;
  const { data, isFetching } = useProducts(
    { search: term, category_id: categoryId !== "all" ? categoryId : undefined, per_page: SUGGESTIONS },
    { enabled },
  );
  const results = enabled ? (data?.data ?? []) : [];
  const total = enabled ? (data?.meta.total ?? 0) : 0;
  const waiting = query.trim().length >= MIN_CHARS && (term !== query.trim() || (isFetching && !data));
  const showPanel = open && query.trim().length >= MIN_CHARS;

  // A new page closes the results.
  const [shownOn, setShownOn] = useState(pathname);
  if (shownOn !== pathname) {
    setShownOn(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function resultsHref() {
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    const suffix = params.size ? `?${params}` : "";
    return categoryId !== "all" ? `/category/${categoryId}${suffix}` : `/shop${suffix}`;
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setOpen(false);
    if (active >= 0 && results[active]) {
      router.push(`/product/${results[active].id}`);
      return;
    }
    (document.activeElement as HTMLElement | null)?.blur();
    router.push(resultsHref());
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    if (!results.length) return;
    event.preventDefault();
    setOpen(true);
    setActive((index) => {
      if (event.key === "ArrowDown") return index + 1 >= results.length ? 0 : index + 1;
      return index <= 0 ? results.length - 1 : index - 1;
    });
  }

  return (
    <div ref={rootRef} className="relative w-full">
      <form
        role="search"
        onSubmit={submit}
        className={`flex items-center rounded-full border bg-cs-bg p-1.5 transition focus-within:border-cs-navy focus-within:bg-white ${showPanel ? "border-cs-navy bg-white" : "border-cs-border"}`}
      >
        {withCategory && (
          <div className="hidden items-center border-r border-cs-border pl-4 pr-3 sm:flex lg:hidden xl:flex">
            <select aria-label="Category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="max-w-40 cursor-pointer truncate bg-transparent pr-2 text-xs font-semibold text-cs-navy focus:outline-none">
              <option value="all">{site.search_all_label}</option>
              {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
            </select>
          </div>
        )}
        <i className={`fa-solid fa-magnifying-glass pl-3.5 text-sm text-cs-muted ${withCategory ? "sm:hidden lg:inline xl:hidden" : ""}`} aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-label={site.search_button_text || "Search"}
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={site.search_placeholder}
          className="w-full min-w-0 appearance-none bg-transparent px-3 py-2 text-sm text-cs-text placeholder:text-cs-muted focus:outline-none sm:px-4 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActive(-1);
              rootRef.current?.querySelector("input")?.focus();
            }}
            aria-label={label("search_clear", "Clear search")}
            className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-cs-muted transition hover:bg-cs-border/60 hover:text-cs-navy"
          >
            <i className="fa-solid fa-xmark text-xs" />
          </button>
        )}
        <button type="submit" aria-label={site.search_button_text || "Search"} className="flex shrink-0 items-center gap-2 rounded-full bg-cs-red px-4 py-2.5 text-sm font-bold text-white transition hover:bg-cs-red-hover sm:px-6">
          <i className="fa-solid fa-magnifying-glass text-xs" />
          <span className="hidden sm:inline">{site.search_button_text}</span>
        </button>
      </form>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-[1rem] border border-cs-border bg-white shadow-xl">
          {waiting && results.length === 0 ? (
            <div className="space-y-1 p-2" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-3 rounded-[0.75rem] p-2">
                  <span className="h-11 w-11 shrink-0 animate-pulse rounded-[0.6rem] bg-cs-bg" />
                  <span className="flex-1 space-y-1.5">
                    <span className="block h-3 w-3/4 animate-pulse rounded-full bg-cs-bg" />
                    <span className="block h-2.5 w-1/3 animate-pulse rounded-full bg-cs-bg" />
                  </span>
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="px-5 py-6 text-center">
              <p className="text-sm font-bold text-cs-navy">{label("search_no_results", "No products found for “{query}”", { query: query.trim() })}</p>
              <p className="mt-1 text-xs text-cs-muted">{label("search_no_results_hint", "Try a brand, product name or SKU.")}</p>
            </div>
          ) : (
            <>
              <ul id={listId} role="listbox" aria-label={site.search_button_text || "Search"} className={`max-h-[min(60vh,26rem)] overflow-y-auto p-2 ${waiting ? "opacity-60" : ""}`}>
                {results.map((product, index) => {
                  const image = imageVariant(product.image, product.image_variants, 128);
                  const category = product.sub_category?.name ?? product.category?.name ?? "";
                  return (
                    <li key={product.id} id={`${listId}-${index}`} role="option" aria-selected={index === active}>
                      <Link
                        href={`/product/${product.id}`}
                        onClick={() => setOpen(false)}
                        onMouseEnter={() => setActive(index)}
                        className={`flex items-center gap-3 rounded-[0.75rem] p-2 transition ${index === active ? "bg-cs-bg" : "hover:bg-cs-bg"}`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[0.6rem] border border-cs-border bg-white p-1">
                          {image && <CmsImage src={image} alt="" width={128} height={128} sizes="44px" loading="eager" className="h-full w-full object-contain" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-1 text-[13px] font-bold text-cs-navy">{product.name}</span>
                          <span className="mt-0.5 block truncate text-[11px] text-cs-muted">
                            {category}
                            {category && product.sku ? " · " : ""}
                            {product.sku}
                          </span>
                        </span>
                        {product.prices_visible && product.current_price !== null && (
                          <span className="shrink-0 text-[13px] font-extrabold text-cs-navy">{formatPrice(product.current_price)}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={resultsHref()}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-3 border-t border-cs-border bg-cs-bg px-4 py-3 text-xs font-bold text-cs-red transition hover:bg-cs-border/40"
              >
                <span className="truncate">{label("search_view_all", "View all results for “{query}”", { query: query.trim() })}</span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {total > 0 && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-cs-navy">{total}</span>}
                  <i className="fa-solid fa-arrow-right text-[10px]" />
                </span>
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
