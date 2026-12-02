import { getCategoryBySlug, queryProducts } from "@/lib/store-queries";
import { notFound } from "next/navigation";
import CategoryPageClient from "./CategoryPageClient";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await getCategoryBySlug(decodeURIComponent(slug));
  if (!category) notFound();

  const page = Math.max(1, Number(sp.page) || 1);
  const limit = 24;
  const offset = (page - 1) * limit;

  const { products, total, brands } = await queryProducts({
    categorySlug: slug,
    brand: sp.brand ? String(sp.brand) : undefined,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    inStockOnly: sp.inStock === "1",
    sort: (sp.sort as "newest" | "price_asc" | "price_desc" | "rating" | "discount") || "newest",
    limit,
    offset,
  });

  return (
    <CategoryPageClient
      category={category}
      products={products}
      total={total}
      brands={brands}
      page={page}
      limit={limit}
      currentFilters={{
        brand: sp.brand ? String(sp.brand) : undefined,
        minPrice: sp.minPrice ? String(sp.minPrice) : undefined,
        maxPrice: sp.maxPrice ? String(sp.maxPrice) : undefined,
        inStock: sp.inStock === "1",
        sort: sp.sort ? String(sp.sort) : "newest",
      }}
    />
  );
}
