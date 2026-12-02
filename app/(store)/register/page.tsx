"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CircleX, Eye, EyeOff } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { EGYPT_GOVERNORATES } from "@/lib/utils";
import { STORE_BRAND } from "@/lib/brand";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function RegisterPage() {
  const { loadUser, showToast } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", confirmPassword: "", city: "", address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
      showToast("تم إنشاء حسابك بنجاح! مرحبًا بك", "success");
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  if (DEMO_MODE) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-black text-slate-900">إنشاء الحسابات غير متاح</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">هذه نسخة عرض تجريبية. يمكنك تصفح المنتجات وتجربة السلة وإتمام الطلب دون إنشاء حساب.</p>
          <Link href="/products" className="mt-6 inline-flex rounded-xl bg-[#137c72] px-5 py-3 font-bold text-white">تصفّح المنتجات</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="inline-flex items-center"><Image src="/images/madar-icon.svg" alt="شعار مدار" width={44} height={44} className="h-11 w-11 rounded-xl" /></div>
              <span className="font-black text-2xl">{STORE_BRAND.name}</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-slate-900">إنشاء حساب جديد</h1>
          <p className="text-slate-500 mt-1 text-sm">أنشئ حسابك لمتابعة طلباتك وإدارة بياناتك</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-5 font-semibold">
              <span className="inline-flex items-center gap-2"><CircleX size={16} aria-hidden="true" />{error}</span>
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
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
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
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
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
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                placeholder="6 أحرف على الأقل"
                dir="ltr"
              />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-[#137c72]">{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}{showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}</button>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">تأكيد كلمة المرور *</label>
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                value={form.confirmPassword}
                onChange={(e) => set("confirmPassword", e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                placeholder="أعد كتابة كلمة المرور"
                dir="ltr"
              />
              <button type="button" onClick={() => setShowConfirmPassword((v) => !v)} className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-[#137c72]">{showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}{showConfirmPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}</button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#137c72] hover:bg-[#0b5e58] text-white py-3.5 rounded-xl font-black text-base transition-all disabled:opacity-60 shadow-lg"
            >
              {loading ? "⏳ جاري التسجيل..." : "إنشاء الحساب"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            لديك حساب بالفعل؟{" "}
            <Link href="/login" className="text-[#137c72] font-bold hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}





