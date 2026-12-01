"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Flame, PackageCheck, Search, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import type { Category, Product } from "@/lib/types";

interface Filters {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  deals?: boolean;
  featured?: boolean;
  isNew?: boolean;
  sort?: string;
}

interface Props {
  products: Product[];
  total: number;
  brands: string[];
  categories: Category[];
  page: number;
  limit: number;
  currentFilters: Filters;
}

const SORT_OPTIONS = [
  { value: "newest", label: "الأحدث" },
  { value: "rating", label: "الأعلى تقييمًا" },
  { value: "price_asc", label: "السعر: الأقل" },
  { value: "price_desc", label: "السعر: الأعلى" },
  { value: "discount", label: "أعلى خصم" },
];

export default function ProductsPageClient({
  products,
  total,
  brands,
  categories,
  page,
  limit,
  currentFilters,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const totalPages = Math.ceil(total / limit);

  function buildUrl(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "" || v === "false") params.delete(k);
      else params.set(k, v);
    }
    params.delete("page");
    return `/products?${params.toString()}`;
  }

  function handleFilter(overrides: Record<string, string | undefined>) {
    router.push(buildUrl(overrides));
  }

  const pageTitle = currentFilters.q
    ? `نتائج البحث عن: "${currentFilters.q}"`
    : currentFilters.deals
    ? "أحدث العروض والتخفيضات"
    : currentFilters.featured
    ? "المنتجات المميزة"
    : currentFilters.isNew
    ? "وصل حديثًا"
    : "جميع المنتجات";

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-500 mb-4 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#137c72]">الرئيسية</Link>
        <span>›</span>
        <span className="text-slate-800 font-semibold">{pageTitle}</span>
      </nav>

      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{pageTitle}</h1>
          <p className="text-sm text-slate-500 mt-1">{total} منتج</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFiltersOpen((open) => !open)}
            className="lg:hidden px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold"
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal size={16} aria-hidden="true" /> الفلاتر
          </button>
          <select
            value={currentFilters.sort || "newest"}
            onChange={(e) => handleFilter({ sort: e.target.value })}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold outline-none hover:border-[#137c72] cursor-pointer"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className={`${filtersOpen ? "block" : "hidden"} w-full lg:w-64 shrink-0 lg:block space-y-5`}>
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-5">
            <h3 className="font-black text-slate-900">تصفية النتائج</h3>

            {/* Quick filters */}
            <div className="space-y-2">
              {[
                { label: "العروض والخصومات", key: "deals", Icon: Flame },
                { label: "وصل حديثًا", key: "new", Icon: Sparkles },
                { label: "المميزة", key: "featured", Icon: Star },
                { label: "المتاحة في المخزون", key: "inStock", Icon: PackageCheck },
              ].map(({ label, key, Icon }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={
                      key === "deals" ? !!currentFilters.deals
                      : key === "new" ? !!currentFilters.isNew
                      : key === "featured" ? !!currentFilters.featured
                      : !!currentFilters.inStock
                    }
                    onChange={(e) => handleFilter({ [key]: e.target.checked ? "1" : undefined })}
                    className="accent-[#137c72] w-4 h-4"
                  />
                  <span className="flex items-center gap-1.5 text-sm"><Icon size={15} aria-hidden="true" />{label}</span>
                </label>
              ))}
            </div>

            {/* Category */}
            <div>
              <h4 className="font-bold text-sm text-slate-700 mb-2">التصنيف</h4>
              <div className="space-y-1 max-h-44 overflow-y-auto">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    checked={!currentFilters.category}
                    onChange={() => handleFilter({ category: undefined })}
                    className="accent-[#137c72]"
                  />
                  <span className="text-sm">الكل</span>
                </label>
                {categories.map((c) => (
                  <label key={c.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      checked={currentFilters.category === c.slug}
                      onChange={() => handleFilter({ category: c.slug })}
                      className="accent-[#137c72]"
                    />
                    <span className="text-sm">{c.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <h4 className="font-bold text-sm text-slate-700 mb-2">نطاق السعر</h4>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="من"
                  defaultValue={currentFilters.minPrice}
                  onBlur={(e) => handleFilter({ minPrice: e.target.value || undefined })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-[#137c72]"
                />
                <input
                  type="number"
                  placeholder="إلى"
                  defaultValue={currentFilters.maxPrice}
                  onBlur={(e) => handleFilter({ maxPrice: e.target.value || undefined })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-[#137c72]"
                />
              </div>
            </div>

            {/* Brands */}
            {brands.length > 0 && (
              <div>
                <h4 className="font-bold text-sm text-slate-700 mb-2">الماركة</h4>
                <div className="space-y-1 max-h-44 overflow-y-auto">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="brand"
                      checked={!currentFilters.brand}
                      onChange={() => handleFilter({ brand: undefined })}
                      className="accent-[#137c72]"
                    />
                    <span className="text-sm">الكل</span>
                  </label>
                  {brands.map((b) => (
                    <label key={b} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="brand"
                        checked={currentFilters.brand === b}
                        onChange={() => handleFilter({ brand: b })}
                        className="accent-[#137c72]"
                      />
                      <span className="text-sm">{b}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <Link href="/products" className="block text-center text-sm text-red-500 hover:underline font-semibold">
              مسح الفلاتر
            </Link>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {products.length === 0 ? (
            <div className="text-center py-24 text-slate-400">
              <Search size={38} strokeWidth={1.4} className="mx-auto mb-4" aria-hidden="true" />
              <p className="font-semibold text-lg">لا توجد نتائج مطابقة</p>
              <Link href="/products" className="text-[#137c72] hover:underline mt-2 inline-block">
                عرض كل المنتجات
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={buildUrl({ page: String(p) })}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-colors
                        ${p === page ? "bg-[#137c72] text-white" : "bg-white border border-slate-200 text-slate-700 hover:border-[#137c72]"}`}
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
