"use client";
import { useEffect, useState } from "react";
import type { StoreSettings } from "@/lib/types";

const EMPTY_SETTINGS: StoreSettings = {
  store_name: "",
  store_tagline: "",
  hotline: "",
  support_email: "",
  shipping_fee: 95,
  free_shipping_threshold: 5000,
  payment_mode: "MOCK_SAFE",
  enable_cod: true,
  enable_card: false,
  enable_valu: false,
  enable_bank_installment: false,
  enable_home_delivery: true,
  enable_store_pickup: true,
  branches: [],
  announcement_text: "",
};

const CHECKBOX_FIELDS: Array<[keyof StoreSettings, string]> = [
  ["enable_cod", "الدفع عند الاستلام"],
  ["enable_card", "الدفع بالبطاقة (تجريبي)"],
  ["enable_valu", "تقسيط ValU (تجريبي)"],
  ["enable_bank_installment", "تقسيط بنكي (تجريبي)"],
  ["enable_home_delivery", "التوصيل للمنزل"],
  ["enable_store_pickup", "الاستلام من الفرع"],
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "تعذر تحميل الإعدادات");
        return data.settings as StoreSettings;
      })
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "تعذر تحميل الإعدادات");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const saveSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر حفظ الإعدادات");
      setSettings(data.settings);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ الإعدادات");
    } finally {
      setSaving(false);
    }
  };

  const update = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  if (loading) return <p className="py-16 text-center text-slate-500">جارٍ تحميل الإعدادات...</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-black text-slate-900">إعدادات المتجر</h1>
        <p className="mt-1 text-sm text-slate-500">تُحفظ هذه القيم محليًا وتتحكم في معلومات المتجر والطلبات.</p>
      </header>
      <form onSubmit={saveSettings} className="space-y-6">
        <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
          {([
            ["store_name", "اسم المتجر", "text"],
            ["store_tagline", "الوصف المختصر", "text"],
            ["hotline", "الخط الساخن", "tel"],
            ["support_email", "البريد الإلكتروني للدعم", "email"],
          ] as const).map(([key, label, type]) => (
            <label key={key} className="space-y-1 text-sm font-semibold text-slate-700">
              {label}
              <input type={type} value={settings[key]} onChange={(e) => update(key, e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
            </label>
          ))}
          <label className="space-y-1 text-sm font-semibold text-slate-700">
            رسوم الشحن
            <input type="number" min="0" value={settings.shipping_fee} onChange={(e) => update("shipping_fee", Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="space-y-1 text-sm font-semibold text-slate-700">
            حد الشحن المجاني
            <input type="number" min="0" value={settings.free_shipping_threshold} onChange={(e) => update("free_shipping_threshold", Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="space-y-1 text-sm font-semibold text-slate-700 sm:col-span-2">
            شريط الإعلان
            <input value={settings.announcement_text} onChange={(e) => update("announcement_text", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
          </label>
        </section>

        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">التوصيل والدفع</h2>
          <p className="text-xs text-amber-700">وسائل البطاقة والتقسيط تجريبية ولا تعالج دفعات فعلية.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {CHECKBOX_FIELDS.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => update(key, e.target.checked)} className="accent-[#137c72]" />
                {label}
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">الفروع</h2>
          {settings.branches.map((branch, index) => (
            <div key={`${index}-${branch}`} className="flex gap-2">
              <input value={branch} onChange={(e) => update("branches", settings.branches.map((item, itemIndex) => itemIndex === index ? e.target.value : item))} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <button type="button" onClick={() => update("branches", settings.branches.filter((_, itemIndex) => itemIndex !== index))} aria-label={`حذف ${branch}`} className="px-3 text-red-700">حذف</button>
            </div>
          ))}
          <button type="button" onClick={() => update("branches", [...settings.branches, ""])} className="text-sm font-bold text-[#137c72]">+ إضافة فرع</button>
        </section>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {saved && <p role="status" className="text-sm text-emerald-700">تم حفظ الإعدادات.</p>}
        <button disabled={saving} className="rounded-lg bg-[#137c72] px-5 py-3 font-bold text-white disabled:opacity-60">{saving ? "جارٍ الحفظ..." : "حفظ الإعدادات"}</button>
      </form>
    </div>
  );
}