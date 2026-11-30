"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { EGYPT_GOVERNORATES } from "@/lib/utils";

export default function RegisterPage() {
  const { loadUser, showToast } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", confirmPassword: "", city: "", address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await loadUser();
      showToast("تم إنشاء حسابك بنجاح! مرحبًا بك 🎉", "success");
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="bg-[#f37021] text-white font-black text-2xl px-4 py-2 rounded-xl">2T</div>
              <span className="font-black text-2xl">تو تك مصر</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-slate-900">إنشاء حساب جديد</h1>
          <p className="text-slate-500 mt-1 text-sm">انضم إلى أكثر من 100,000 عميل</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-5 font-semibold">
              ✕ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: "name", label: "الاسم الكامل", type: "text", placeholder: "محمد أحمد إبراهيم", required: true },
              { key: "email", label: "البريد الإلكتروني", type: "email", placeholder: "example@email.com", required: true, ltr: true },
              { key: "phone", label: "رقم الموبايل", type: "tel", placeholder: "01012345678", required: false, ltr: true },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>
                <input
                  type={field.type}
                  required={field.required}
                  value={form[field.key as keyof typeof form]}
                  onChange={(e) => set(field.key, e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                  placeholder={field.placeholder}
                  dir={field.ltr ? "ltr" : "rtl"}
                />
              </div>
            ))}
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">المحافظة</label>
              <select
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
              >
                <option value="">اختر محافظتك</option>
                {EGYPT_GOVERNORATES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">كلمة المرور *</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                placeholder="6 أحرف على الأقل"
                dir="ltr"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">تأكيد كلمة المرور *</label>
              <input
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => set("confirmPassword", e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                placeholder="أعد كتابة كلمة المرور"
                dir="ltr"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#f37021] hover:bg-[#d45f10] text-white py-3.5 rounded-xl font-black text-base transition-all disabled:opacity-60 shadow-lg"
            >
              {loading ? "⏳ جاري التسجيل..." : "إنشاء الحساب"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            لديك حساب بالفعل؟{" "}
            <Link href="/login" className="text-[#f37021] font-bold hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
