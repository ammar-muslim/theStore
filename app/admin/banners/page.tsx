"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { Banner, BannerPosition } from "@/lib/types";

type BannerForm = Omit<Banner, "id">;

const EMPTY_BANNER: BannerForm = {
  title: "",
  subtitle: "",
  badge_text: "",
  cta_text: "تسوّق الآن",
  cta_link: "/products",
  image_url: "/images/banners/hero-mega.svg",
  bg_color: "#18181b",
  position: "HERO",
  sort_order: 0,
  is_active: true,
};

const POSITION_LABELS: Record<BannerPosition, string> = {
  HERO: "رئيسي",
  PROMO_GRID: "ترويجي جانبي",
  STRIP: "شريط",
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState<BannerForm>(EMPTY_BANNER);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");

  const fetchBanners = useCallback(async () => {
    const res = await fetch("/api/admin/banners");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "تعذر تحميل البانرات");
    return data.banners as Banner[];
  }, []);

  useEffect(() => {
    let active = true;
    fetchBanners()
      .then((items) => {
        if (active) setBanners(items);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "تعذر تحميل البانرات");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchBanners]);

  const resetForm = () => {
    setForm(EMPTY_BANNER);
    setEditingId(null);
  };

  const saveBanner = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(editingId ? `/api/admin/banners/${editingId}` : "/api/admin/banners", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر حفظ البانر");
      setBanners(await fetchBanners());
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ البانر");
    } finally {
      setSaving(false);
    }
  };

  const editBanner = (banner: Banner) => {
    setEditingId(banner.id);
    setForm({ ...banner });
  };

  const deleteBanner = async (banner: Banner) => {
    if (!window.confirm(`حذف البانر «${banner.title}»؟`)) return;
    setError("");
    try {
      const res = await fetch(`/api/admin/banners/${banner.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر حذف البانر");
      setBanners(await fetchBanners());
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حذف البانر");
    }
  };

  const update = <K extends keyof BannerForm>(key: K, value: BannerForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر رفع الصورة");
      update("image_url", data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر رفع الصورة");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black text-slate-900">البانرات والعروض</h1>
        <p className="mt-1 text-sm text-slate-500">إدارة شرائح الصفحة الرئيسية والبانرات الترويجية.</p>
      </header>
      <form onSubmit={saveBanner} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold text-slate-700">العنوان<input required value={form.title} onChange={(e) => update("title", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">الشارة<input value={form.badge_text || ""} onChange={(e) => update("badge_text", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700 md:col-span-2">الوصف<input value={form.subtitle || ""} onChange={(e) => update("subtitle", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">نص الزر<input value={form.cta_text || ""} onChange={(e) => update("cta_text", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">رابط الزر<input required value={form.cta_link} onChange={(e) => update("cta_link", e.target.value)} dir="ltr" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">صورة البانر</label>
          {form.image_url && <Image src={form.image_url} alt="معاينة صورة البانر" width={144} height={80} unoptimized className="h-20 w-36 rounded-lg border border-slate-200 bg-slate-50 object-contain" />}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
            {uploadingImage ? "جارٍ رفع الصورة..." : "اختيار صورة من الجهاز"}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleImageUpload} disabled={uploadingImage} className="hidden" />
          </label>
          <p className="text-xs text-slate-500">PNG أو JPG أو WEBP أو SVG — بحد أقصى 5 ميجابايت</p>
        </div>
        <label className="space-y-1 text-sm font-semibold text-slate-700">لون الخلفية<input type="color" value={form.bg_color} onChange={(e) => update("bg_color", e.target.value)} className="block h-10 w-16 rounded border border-slate-300" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">الموضع<select value={form.position} onChange={(e) => update("position", e.target.value as BannerPosition)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal">{Object.entries(POSITION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">ترتيب العرض<input type="number" value={form.sort_order} onChange={(e) => update("sort_order", Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        {editingId && <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={form.is_active} onChange={(e) => update("is_active", e.target.checked)} className="accent-[#137c72]" />مفعّل</label>}
        <div className="flex gap-2 md:col-span-2">
          <button disabled={saving} className="rounded-lg bg-[#137c72] px-4 py-2 font-bold text-white disabled:opacity-60">{saving ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة بانر"}</button>
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold">إلغاء</button>}
        </div>
      </form>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {loading ? <p className="py-8 text-center text-slate-500">جارٍ تحميل البانرات...</p> : (
        <div className="grid gap-3 md:grid-cols-2">
          {banners.map((banner) => (
            <article key={banner.id} className="flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="h-16 w-24 shrink-0 rounded-lg" style={{ backgroundColor: banner.bg_color, backgroundImage: `url("${banner.image_url}")`, backgroundPosition: "center", backgroundSize: "cover" }} />
              <div className="min-w-0 flex-1"><h2 className="truncate font-bold text-slate-800">{banner.title}</h2><p className="text-xs text-slate-500">{POSITION_LABELS[banner.position]} · {banner.is_active ? "مفعّل" : "مخفي"}</p></div>
              <div className="flex shrink-0 gap-2"><button onClick={() => editBanner(banner)} className="text-sm font-semibold text-blue-700">تعديل</button><button onClick={() => deleteBanner(banner)} className="text-sm font-semibold text-red-700">حذف</button></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}