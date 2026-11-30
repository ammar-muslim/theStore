"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";

export default function LoginPage() {
  const { loadUser, showToast } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
              <div className="bg-[#f37021] text-white font-black text-2xl px-4 py-2 rounded-xl">2T</div>
              <span className="font-black text-2xl">تو تك مصر</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-slate-900">تسجيل الدخول</h1>
          <p className="text-slate-500 mt-1 text-sm">مرحبًا بك مجددًا في متجرنا</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-5 font-semibold">
              ✕ {error}
            </div>
          )}

          {/* Demo credentials */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs mb-5 space-y-1">
            <p className="font-bold text-blue-800">بيانات الدخول التجريبية:</p>
            <p><span className="font-semibold">عميل:</span> customer@2tech.eg / Customer@2Tech2026</p>
            <p><span className="font-semibold">مدير:</span> admin@2tech.eg / Admin@2Tech2026</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                placeholder="example@email.com"
                dir="ltr"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">كلمة المرور</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                placeholder="••••••••"
                dir="ltr"
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#f37021] hover:bg-[#d45f10] text-white py-3.5 rounded-xl font-black text-base transition-all disabled:opacity-60 shadow-lg"
            >
              {loading ? "⏳ جاري الدخول..." : "تسجيل الدخول"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            ليس لديك حساب؟{" "}
            <Link href="/register" className="text-[#f37021] font-bold hover:underline">
              إنشاء حساب جديد
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
