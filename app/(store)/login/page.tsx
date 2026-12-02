"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CircleX, Eye, EyeOff } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORE_BRAND } from "@/lib/brand";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function LoginPage() {
  const { loadUser, showToast } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await loadUser();
      showToast(`أهلًا بعودتك، ${data.user.name}!`, "success");
      router.push(data.user.role === "ADMIN" ? "/admin" : "/");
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
              <div className="inline-flex items-center"><Image src="/images/madar-icon.svg" alt="شعار مدار" width={44} height={44} className="h-11 w-11 rounded-xl" /></div>
              <span className="font-black text-2xl">{STORE_BRAND.name}</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-slate-900">{DEMO_MODE ? "دخول إدارة المتجر" : "تسجيل الدخول"}</h1>
          <p className="text-slate-500 mt-1 text-sm">{DEMO_MODE ? "الدخول مخصص لمدير المتجر فقط في نسخة العرض." : "مرحبًا بك مجددًا في متجرنا"}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-5 font-semibold">
              <span className="inline-flex items-center gap-2"><CircleX size={16} aria-hidden="true" />{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                placeholder="example@email.com"
                dir="ltr"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">كلمة المرور</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full px-4 pl-12 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                  placeholder="••••••••"
                  dir="ltr"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#137c72] p-1"
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#137c72] hover:bg-[#0b5e58] text-white py-3.5 rounded-xl font-black text-base transition-all disabled:opacity-60 shadow-lg"
              style={{ backgroundColor: "#137c72", color: "#ffffff" }}
            >
              {loading ? "⏳ جاري الدخول..." : "تسجيل الدخول"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            ليس لديك حساب؟{" "}
            <Link href="/register" className="text-[#137c72] font-bold hover:underline">
              إنشاء حساب جديد
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}



