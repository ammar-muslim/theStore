"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { BadgePercent, Check, CheckCircle2, CircleX, ImagePlus, Sparkles, Star, X } from "lucide-react";
import { formatEGP, getDiscountPercent } from "@/lib/utils";
import type { Product, Category } from "@/lib/types";

interface ProductFormData {
  name: string;
  sku: string;
  brand: string;
  category_id: number | "";
  short_description: string;
  description: string;
  price: number | "";
  old_price: number | "";
  stock: number | "";
  warranty_months: number | "";
  images: string[];
  specs: Record<string, string>;
  is_featured: boolean;
  is_deal: boolean;
  is_new: boolean;
  is_active: boolean;
}

const EMPTY_FORM: ProductFormData = {
  name: "", sku: "", brand: "", category_id: "", short_description: "", description: "",
  price: "", old_price: "", stock: "", warranty_months: 12,
  images: ["/images/products/laptop-business.svg"],
  specs: {}, is_featured: false, is_deal: false, is_new: false, is_active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [specKey, setSpecKey] = useState("");
  const [specVal, setSpecVal] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    const [pr, cr] = await Promise.all([
      fetch(`/api/admin/products${search ? `?q=${encodeURIComponent(search)}` : ""}`).then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ]);
    return { products: pr.products || [], categories: cr.categories || [] };
  }, [search]);

  useEffect(() => {
    let active = true;
    loadData()
      .then((data) => {
        if (!active) return;
        setProducts(data.products);
        setCategories(data.categories);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setProducts([]);
        setCategories([]);
        setLoading(false);
      });
    return () => { active = false; };
  }, [loadData]);

  const refreshData = async () => {
    setLoading(true);
    try {
      const data = await loadData();
      setProducts(data.products);
      setCategories(data.categories);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => { setForm(EMPTY_FORM); setEditingId(null); setModalOpen(true); };
  const openEdit = (p: Product) => {
    setForm({
      name: p.name, sku: p.sku, brand: p.brand, category_id: p.category_id,
      short_description: p.short_description || "", description: p.description,
      price: p.price, old_price: p.old_price || "",
      stock: p.stock, warranty_months: p.warranty_months,
      images: p.images?.length ? p.images : ["/images/products/laptop-business.svg"],
      specs: p.specs || {}, is_featured: p.is_featured, is_deal: p.is_deal,
      is_new: p.is_new, is_active: p.is_active,
    });
    setEditingId(p.id);
    setModalOpen(true);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) { showToast("تم حذف المنتج"); refreshData(); }
    else showToast("فشل الحذف", false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) setForm((f) => ({ ...f, images: [data.url, ...f.images].slice(0, 5) }));
      else showToast(data.error || "فشل الرفع", false);
    } catch { showToast("خطأ في رفع الصورة", false); }
    finally { setUploadingImage(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), old_price: form.old_price ? Number(form.old_price) : null, stock: Number(form.stock), warranty_months: Number(form.warranty_months) };
      const res = editingId
        ? await fetch(`/api/admin/products/${editingId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        : await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setModalOpen(false);
      showToast(editingId ? "تم تعديل المنتج" : "تم إضافة المنتج");
      refreshData();
    } catch (err) { showToast(err instanceof Error ? err.message : "خطأ", false); }
    finally { setSaving(false); }
  };

  const addSpec = () => {
    if (!specKey.trim()) return;
    setForm((f) => ({ ...f, specs: { ...f.specs, [specKey.trim()]: specVal } }));
    setSpecKey(""); setSpecVal("");
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed top-5 left-1/2 -translate-x-1/2 z-[9999] px-5 py-3 rounded-xl text-white font-bold shadow-xl ${toast.ok ? "bg-emerald-600" : "bg-red-600"}`}>
          {toast.ok ? <Check size={16} aria-hidden="true" /> : <CircleX size={16} aria-hidden="true" />} {toast.msg}
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">إدارة المنتجات</h1>
          <p className="text-sm text-slate-500">{products.length} منتج</p>
        </div>
        <button onClick={openCreate} className="bg-[#137c72] text-white px-5 py-2.5 rounded-xl font-bold hover:bg-[#0b5e58] transition-colors">
          + إضافة منتج
        </button>
      </div>

      <div className="flex gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => { setLoading(true); setSearch(e.target.value); }}
          placeholder="ابحث عن منتج..."
          className="flex-1 max-w-sm px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm bg-white"
        />
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">⏳ جاري التحميل...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-right px-5 py-3 font-bold text-slate-600">المنتج</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600 hidden sm:table-cell">التصنيف</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600">السعر</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600 hidden md:table-cell">المخزون</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600 hidden lg:table-cell">الحالة</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                          <Image src={p.images?.[0] || "/images/products/laptop-business.svg"} alt="" fill className="object-contain p-1" unoptimized />
                        </div>
                        <div>
                          <div className="font-bold text-slate-800 line-clamp-1 max-w-[200px]">{p.name}</div>
                          <div className="text-xs text-slate-400">{p.brand} • {p.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 hidden sm:table-cell">{p.category_name || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#137c72]">{formatEGP(p.price)}</div>
                      {p.old_price && p.old_price > p.price && (
                        <div className="text-xs text-red-500 font-semibold">-{getDiscountPercent(p.price, p.old_price)}%</div>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${p.stock <= 0 ? "bg-red-100 text-red-700" : p.stock <= 10 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex flex-col gap-1">
                        {p.is_featured && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold w-fit">مميز</span>}
                        {p.is_deal && <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold w-fit">عرض</span>}
                        {!p.is_active && <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold w-fit">مخفي</span>}
                        {p.is_new && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold w-fit">جديد</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="text-xs font-semibold text-blue-600 hover:underline">تعديل</button>
                        <button onClick={() => handleDelete(p.id, p.name)} className="text-xs font-semibold text-red-600 hover:underline">حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {products.length === 0 && (
            <div className="text-center py-12 text-slate-400">لا توجد منتجات مطابقة</div>
          )}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="font-black text-xl text-slate-900">
                {editingId ? "تعديل المنتج" : "إضافة منتج جديد"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-slate-700" aria-label="إغلاق نموذج المنتج"><X size={21} aria-hidden="true" /></button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">اسم المنتج *</label>
                  <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">SKU *</label>
                  <input required value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" dir="ltr" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">الماركة *</label>
                  <input required value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">التصنيف *</label>
                  <select required value={form.category_id} onChange={(e) => setForm((f) => ({ ...f, category_id: Number(e.target.value) }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm">
                    <option value="">-- اختر تصنيفًا --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.parent_id ? "  └ " : ""}{c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">السعر الحالي (ج.م) *</label>
                  <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value ? Number(e.target.value) : "" }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">السعر قبل الخصم (اختياري)</label>
                  <input type="number" min="0" step="0.01" value={form.old_price} onChange={(e) => setForm((f) => ({ ...f, old_price: e.target.value ? Number(e.target.value) : "" }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">الكمية في المخزون</label>
                  <input type="number" min="0" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value ? Number(e.target.value) : "" }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">مدة الضمان (أشهر)</label>
                  <input type="number" min="1" value={form.warranty_months} onChange={(e) => setForm((f) => ({ ...f, warranty_months: Number(e.target.value) }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700 mb-1 block">وصف مختصر</label>
                <input value={form.short_description} onChange={(e) => setForm((f) => ({ ...f, short_description: e.target.value }))} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm" />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1 block">وصف كامل *</label>
                <textarea required rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm resize-none" />
              </div>

              {/* Images */}
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 block">صور المنتج</label>
                <div className="flex gap-2 flex-wrap mb-3">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative w-16 h-16 bg-slate-100 rounded-xl overflow-hidden">
                      <Image src={img} alt="" fill className="object-contain p-1" unoptimized />
                      <button type="button" onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))} aria-label="إزالة الصورة" className="absolute top-0 left-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white"><X size={12} aria-hidden="true" /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 flex-wrap items-center">
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
                    <span className="inline-flex items-center gap-2">{uploadingImage ? "جارٍ الرفع..." : <><ImagePlus size={16} aria-hidden="true" />رفع صورة</>}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  <div className="flex gap-2 flex-1">
                    <input
                      type="text"
                      placeholder="أو أدخل رابط صورة مباشر"
                      dir="ltr"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const val = (e.target as HTMLInputElement).value.trim();
                          if (val) { setForm((f) => ({ ...f, images: [...f.images, val] })); (e.target as HTMLInputElement).value = ""; }
                        }
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#137c72]"
                    />
                  </div>
                </div>
              </div>

              {/* Specs */}
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 block">المواصفات التقنية</label>
                {Object.entries(form.specs).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs bg-slate-100 px-3 py-1 rounded-lg font-semibold">{k}</span>
                    <span className="text-xs text-slate-600 flex-1">{v}</span>
                    <button type="button" onClick={() => setForm((f) => { const s = { ...f.specs }; delete s[k]; return { ...f, specs: s }; })} className="text-red-500 text-xs hover:underline">حذف</button>
                  </div>
                ))}
                <div className="flex gap-2 mt-2">
                  <input placeholder="الخاصية (مثال: المعالج)" value={specKey} onChange={(e) => setSpecKey(e.target.value)} className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#137c72]" />
                  <input placeholder="القيمة" value={specVal} onChange={(e) => setSpecVal(e.target.value)} className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#137c72]" />
                  <button type="button" onClick={addSpec} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold">+</button>
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4">
                {[
                  { key: "is_featured", label: "مميز", Icon: Star },
                  { key: "is_deal", label: "عرض", Icon: BadgePercent },
                  { key: "is_new", label: "جديد", Icon: Sparkles },
                  { key: "is_active", label: "مفعّل", Icon: CheckCircle2 },
                ].map(({ key, label, Icon }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[key as keyof ProductFormData] as boolean}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))}
                      className="accent-[#137c72] w-4 h-4"
                    />
                    <span className="flex items-center gap-1.5 text-sm font-semibold"><Icon size={15} aria-hidden="true" />{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="submit" disabled={saving} className="bg-[#137c72] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#0b5e58] transition-colors disabled:opacity-60">
                  {saving ? "⏳ جاري الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة المنتج"}
                </button>
                <button type="button" onClick={() => setModalOpen(false)} className="border border-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-colors">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
