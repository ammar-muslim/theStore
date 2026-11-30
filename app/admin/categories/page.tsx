"use client";
import { useCallback, useEffect, useState } from "react";
import type { Category } from "@/lib/types";

type CategoryForm = {
  name: string;
  parent_id: number | "";
  description: string;
  image_url: string;
  sort_order: number;
};

const EMPTY_FORM: CategoryForm = {
  name: "",
  parent_id: "",
  description: "",
  image_url: "/images/categories/laptops.svg",
  sort_order: 0,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "تعذر تحميل التصنيفات");
    return data.categories as Category[];
  }, []);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "تعذر تحميل التصنيفات");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchCategories]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const saveCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const url = editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, parent_id: form.parent_id || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر حفظ التصنيف");
      setCategories(await fetchCategories());
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ التصنيف");
    } finally {
      setSaving(false);
    }
  };

  const editCategory = (category: Category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      parent_id: category.parent_id || "",
      description: category.description || "",
      image_url: category.image_url || "",
      sort_order: category.sort_order,
    });
  };

  const deleteCategory = async (category: Category) => {
    if (!window.confirm(`حذف التصنيف «${category.name}»؟`)) return;
    setError("");
    try {
      const res = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر حذف التصنيف");
      setCategories(await fetchCategories());
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حذف التصنيف");
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black text-slate-900">إدارة التصنيفات</h1>
        <p className="mt-1 text-sm text-slate-500">إنشاء التصنيفات وترتيبها وإخفاؤها.</p>
      </header>

      <form onSubmit={saveCategory} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold text-slate-700">
          اسم التصنيف
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">
          التصنيف الأب
          <select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value ? Number(e.target.value) : "" })} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal">
            <option value="">تصنيف رئيسي</option>
            {categories.filter((category) => category.id !== editingId).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold text-slate-700 md:col-span-2">
          الوصف
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">
          رابط الصورة
          <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} dir="ltr" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">
          ترتيب العرض
          <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <div className="flex gap-2 md:col-span-2">
          <button disabled={saving} className="rounded-lg bg-[#f37021] px-4 py-2 font-bold text-white disabled:opacity-60">{saving ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة التصنيف"}</button>
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold">إلغاء</button>}
        </div>
      </form>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {loading ? <p className="py-8 text-center text-slate-500">جارٍ تحميل التصنيفات...</p> : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">التصنيف</th><th className="px-4 py-3">عدد المنتجات</th><th className="px-4 py-3">الترتيب</th><th className="px-4 py-3">الحالة</th><th className="px-4 py-3">الإجراءات</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-4 py-3"><div className="font-bold">{category.parent_id ? "↳ " : ""}{category.name}</div><div className="text-xs text-slate-500">/{category.slug}</div></td>
                  <td className="px-4 py-3">{category.product_count ?? 0}</td>
                  <td className="px-4 py-3">{category.sort_order}</td>
                  <td className="px-4 py-3">{category.is_active ? "مفعّل" : "مخفي"}</td>
                  <td className="px-4 py-3"><div className="flex gap-3"><button onClick={() => editCategory(category)} className="font-semibold text-blue-700">تعديل</button><button onClick={() => deleteCategory(category)} className="font-semibold text-red-700">حذف</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}