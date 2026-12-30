import type { Category } from "@/hooks/useCategories";

/** How many categories the "All Categories" menu lists; the rest are one click away on /shop. */
export const MENU_CATEGORY_LIMIT = 4;

interface MenuSettings {
  all_categories?: { category_id?: number | null }[];
  nav_links?: { url: string }[];
}

/** Products listed under a category's sub-categories (the only count the category tree carries). */
const listedProducts = (category: Category) => (category.children ?? []).reduce((sum, child) => sum + (child.products_count ?? 0), 0);

/**
 * The few categories the menu shows, best first: the ones picked in the admin (all_categories entries with a
 * category_id), then those given a sort order, then those the main navigation links to, then those with the most
 * products. A store with hundreds of ERP categories therefore never fills the screen, and empty or leftover
 * categories only appear when there is nothing better.
 */
export function menuCategories(categories: Category[], site: MenuSettings, limit = MENU_CATEGORY_LIMIT): Category[] {
  const picked = (site.all_categories ?? []).map((entry) => entry.category_id);
  const linked = (site.nav_links ?? []).map((link) => Number(/^\/category\/(\d+)\/?$/.exec(link.url)?.[1]));
  const byId = (ids: (number | null | undefined)[]) => ids.flatMap((id) => categories.find((category) => category.id === id) ?? []);

  const ordered = [
    ...byId(picked),
    ...categories.filter((category) => (category.sort_order ?? 0) > 0).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    ...byId(linked),
    ...[...categories].sort((a, b) => listedProducts(b) - listedProducts(a)),
  ];

  return [...new Set(ordered)].slice(0, limit);
}
