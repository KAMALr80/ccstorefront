import { describe, expect, it } from "vitest";
import type { Category } from "@/hooks/useCategories";
import { MENU_CATEGORY_LIMIT, menuCategories } from "./categoryMenu";

const category = (id: number, products = 0, sort_order = 0): Category => ({
  id,
  name: `Category ${id}`,
  slug: `category-${id}`,
  sort_order,
  children: products ? [{ id: id * 100, name: "Sub", slug: "sub", products_count: products }] : [],
});
const ids = (list: Category[]) => list.map((item) => item.id);

describe("menuCategories", () => {
  it("lists only a few categories, those with the most products first", () => {
    const many = Array.from({ length: 73 }, (_, index) => category(index + 1, index));
    expect(ids(menuCategories(many, {}))).toEqual([73, 72, 71, 70]);
    expect(menuCategories(many, {})).toHaveLength(MENU_CATEGORY_LIMIT);
  });
  it("puts admin picks first, then sort order, then navigation links, then product count", () => {
    const list = [category(1), category(2, 50), category(3), category(4, 0, 2), category(5, 90)];
    const site = { all_categories: [{ category_id: 3 }, {}], nav_links: [{ url: "/shop" }, { url: "/category/1" }] };
    expect(ids(menuCategories(list, site))).toEqual([3, 4, 1, 5]);
  });
  it("never repeats a category and ignores ones that no longer exist", () => {
    const site = { all_categories: [{ category_id: 1 }, { category_id: 99 }], nav_links: [{ url: "/category/1" }] };
    expect(ids(menuCategories([category(1, 5), category(2)], site))).toEqual([1, 2]);
  });
  it("copes with no categories and leaves the given list in its order", () => {
    expect(menuCategories([], {})).toEqual([]);
    const list = [category(1), category(2, 9)];
    menuCategories(list, {});
    expect(ids(list)).toEqual([1, 2]);
  });
});
