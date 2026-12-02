import { queryProducts, getAllCategoriesFlat } from "@/lib/store-queries";
import ProductsPageClient from "./ProductsPageClient";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const limit = 24;
  const offset = (page - 1) * limit;

  const { products, total, brands } = await queryProducts({
    search: sp.q ? String(sp.q) : undefined,
    categorySlug: sp.category ? String(sp.category) : undefined,
    brand: sp.brand ? String(sp.brand) : undefined,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    inStockOnly: sp.inStock === "1",
    dealsOnly: sp.deals === "1",
    featuredOnly: sp.featured === "1",
    newOnly: sp.new === "1",
    sort: (sp.sort as "newest" | "price_asc" | "price_desc" | "rating" | "discount") || "newest",
    limit,
    offset,
  });

  const categories = await getAllCategoriesFlat(false);

  return (
    <ProductsPageClient
      products={products}
      total={total}
      brands={brands}
      categories={categories}
      page={page}
      limit={limit}
      currentFilters={{
        q: sp.q ? String(sp.q) : undefined,
        category: sp.category ? String(sp.category) : undefined,
        brand: sp.brand ? String(sp.brand) : undefined,
        minPrice: sp.minPrice ? String(sp.minPrice) : undefined,
        maxPrice: sp.maxPrice ? String(sp.maxPrice) : undefined,
        inStock: sp.inStock === "1",
        deals: sp.deals === "1",
        featured: sp.featured === "1",
        isNew: sp.new === "1",
        sort: sp.sort ? String(sp.sort) : "newest",
      }}
    />
  );
}
