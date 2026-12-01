"use client";
import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import ProductCard from "@/components/product/ProductCard";
import type { Category, Product } from "@/lib/types";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

interface Filters {
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  sort?: string;
}

interface Props {
  category: Category;
  products: Product[];
  total: number;
  brands: string[];
  page: number;
  limit: number;
  currentFilters: Filters;
}

const SORT_OPTIONS = [
  { value: "newest", label: "الأحدث" },
  { value: "rating", label: "الأعلى تقييمًا" },
  { value: "price_asc", label: "السعر: الأقل أولًا" },
  { value: "price_desc", label: "السعر: الأعلى أولًا" },
  { value: "discount", label: "أعلى خصم" },
];

export default function CategoryPageClient({
  category,
  products,
  total,
  brands,
  page,
  limit,
  currentFilters,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const totalPages = Math.ceil(total / limit);

  function buildUrl(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "" || v === "false") {
        params.delete(k);
      } else {
        params.set(k, v);
      }
    }
    params.delete("page");
    return `${pathname}?${params.toString()}`;
  }

  function handleFilter(overrides: Record<string, string | undefined>) {
    router.push(buildUrl(overrides));
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-500 mb-4 flex items-center gap-2">
        <Link href="/" className="hover:text-[#137c72]">الرئيسية</Link>
        <span>›</span>
        <span className="text-slate-800 font-semibold">{category.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{category.name}</h1>
          {category.description && (
            <p className="text-sm text-slate-500 mt-1">{category.description}</p>
          )}
          <p className="text-sm text-slate-500 mt-1">{total} منتج</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold hover:border-[#137c72] transition-colors"
          >
            <SlidersHorizontal size={16} aria-hidden="true" /> الفلاتر
          </button>
          <select
            value={currentFilters.sort || "newest"}
            onChange={(e) => handleFilter({ sort: e.target.value })}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold outline-none hover:border-[#137c72] transition-colors cursor-pointer"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside
          className={`w-64 shrink-0 space-y-5 ${filtersOpen ? "block" : "hidden"} lg:block`}
        >
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-5">
            <h3 className="font-black text-slate-900">تصفية النتائج</h3>

            {/* Stock filter */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentFilters.inStock || false}
                  onChange={(e) =>
                    handleFilter({ inStock: e.target.checked ? "1" : undefined })
                  }
                  className="w-4 h-4 accent-[#137c72]"
                />
                <span className="text-sm font-semibold">المتاح في المخزون فقط</span>
              </label>
            </div>

            {/* Price range */}
            <div>
              <h4 className="font-bold text-sm text-slate-700 mb-3">نطاق السعر</h4>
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
                <h4 className="font-bold text-sm text-slate-700 mb-3">الماركة</h4>
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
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

            {/* Reset */}
            <Link
              href={pathname}
              className="block text-center text-sm text-red-500 hover:underline font-semibold"
            >
              مسح الفلاتر
            </Link>
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1 min-w-0">
          {products.length === 0 ? (
            <div className="text-center py-24 text-slate-400">
              <Search size={38} strokeWidth={1.4} className="mx-auto mb-4" aria-hidden="true" />
              <p className="font-semibold text-lg">لا توجد منتجات مطابقة للبحث</p>
              <Link href={pathname} className="text-[#137c72] hover:underline mt-2 inline-block">
                مسح الفلاتر
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={buildUrl({ page: String(p) })}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-colors
                        ${p === page
                          ? "bg-[#137c72] text-white"
                          : "bg-white border border-slate-200 text-slate-700 hover:border-[#137c72]"
                        }`}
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
