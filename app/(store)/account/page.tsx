"use client";
import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Package, Settings } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { formatEGP, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/utils";
import type { Order } from "@/lib/types";

function AccountPageContent() {
  const { user, loadUser, showToast } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [tab, setTab] = useState<"profile" | "orders">(searchParams.get("tab") === "orders" ? "orders" : "profile");
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", city: "", address: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  useEffect(() => {
    if (tab === "orders" && user) {
      fetch("/api/orders")
        .then((r) => r.json())
        .then((d) => setOrders(d.orders || []))
        .catch(() => showToast("تعذر تحميل الطلبات", "error"))
        .finally(() => setLoadingOrders(false));
    }
  }, [tab, user, showToast]);

  const handleEditToggle = () => {
    if (editMode) {
      setEditMode(false);
      return;
    }
    if (!user) return;
    setForm({ name: user.name, phone: user.phone || "", city: user.city || "", address: user.address || "" });
    setEditMode(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await loadUser();
      setEditMode(false);
      showToast("تم حفظ البيانات بنجاح", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "حدث خطأ", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-slate-900 mb-8">حسابي الشخصي</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-2xl p-1 mb-8 w-fit">
        {[
          { key: "profile", label: "الملف الشخصي" },
          { key: "orders", label: "طلباتي" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => {
              const nextTab = t.key as "profile" | "orders";
              setTab(nextTab);
              if (nextTab === "orders") setLoadingOrders(true);
            }}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all
              ${tab === t.key ? "bg-white shadow text-[#137c72]" : "text-slate-600 hover:text-slate-900"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="bg-white rounded-2xl border border-slate-100 p-8 max-w-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#137c72] rounded-full flex items-center justify-center text-white font-black text-2xl">
                {user.name[0]}
              </div>
              <div>
                <div className="font-black text-lg text-slate-900">{user.name}</div>
                <div className="text-sm text-slate-500">{user.email}</div>
                {user.role === "ADMIN" && (
                  <span className="text-xs bg-[#137c72] text-white px-2 py-0.5 rounded-full font-bold">مدير</span>
                )}
              </div>
            </div>
            <button
              onClick={handleEditToggle}
              className="text-sm font-semibold text-[#137c72] border border-[#137c72] px-4 py-2 rounded-xl hover:bg-[#137c72] hover:text-white transition-all"
            >
              {editMode ? "إلغاء" : "تعديل"}
            </button>
          </div>

          {editMode ? (
            <div className="space-y-4">
              {[
                { key: "name", label: "الاسم الكامل", type: "text" },
                { key: "phone", label: "رقم الموبايل", type: "tel", ltr: true },
                { key: "city", label: "المدينة / المحافظة", type: "text" },
                { key: "address", label: "العنوان التفصيلي", type: "text" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">{f.label}</label>
                  <input
                    type={f.type}
                    value={form[f.key as keyof typeof form]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                    dir={f.ltr ? "ltr" : "rtl"}
                  />
                </div>
              ))}
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-[#137c72] text-white py-3 rounded-xl font-bold hover:bg-[#0b5e58] transition-colors disabled:opacity-60"
              >
                {saving ? "⏳ جاري الحفظ..." : "حفظ التغييرات"}
              </button>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              {[
                ["البريد الإلكتروني", user.email],
                ["رقم الموبايل", user.phone || "—"],
                ["المدينة", user.city || "—"],
                ["العنوان", user.address || "—"],
                ["تاريخ التسجيل", new Date(user.created_at).toLocaleDateString("ar-EG")],
              ].map(([label, val]) => (
                <div key={label} className="flex gap-3 border-b border-slate-50 pb-3">
                  <span className="font-bold text-slate-600 w-32 shrink-0">{label}:</span>
                  <span className="text-slate-800">{val}</span>
                </div>
              ))}
            </div>
          )}

          {user.role === "ADMIN" && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <Link
                href="/admin"
                className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                <span className="inline-flex items-center gap-2"><Settings size={17} aria-hidden="true" />فتح لوحة الإدارة</span>
              </Link>
            </div>
          )}
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-4">
          {loadingOrders ? (
            <div className="text-center py-12 text-slate-400">⏳ جاري تحميل طلباتك...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Package size={36} strokeWidth={1.5} className="mx-auto mb-4 text-slate-400" aria-hidden="true" />
              <p className="font-semibold text-lg">لا توجد طلبات حتى الآن</p>
              <Link href="/products" className="text-[#137c72] hover:underline mt-2 inline-block font-semibold">
                ابدأ التسوق الآن
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                  <div>
                    <div className="font-black text-slate-900">طلب #{order.order_number}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {new Date(order.created_at).toLocaleDateString("ar-EG", {
                        year: "numeric", month: "long", day: "numeric",
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${ORDER_STATUS_LABELS[order.status]?.color}`}>
                      {ORDER_STATUS_LABELS[order.status]?.label}
                    </span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${PAYMENT_STATUS_LABELS[order.payment_status]?.color}`}>
                      {PAYMENT_STATUS_LABELS[order.payment_status]?.label}
                    </span>
                  </div>
                </div>

                {order.items && (
                  <div className="space-y-2 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-sm text-slate-700">
                        <div className="w-2 h-2 rounded-full bg-[#137c72] shrink-0" />
                        <span className="flex-1">{item.product_name}</span>
                        <span className="text-slate-500">{item.quantity}×</span>
                        <span className="font-bold">{formatEGP(item.line_total)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                  <div className="text-xs text-slate-500">
                    {order.shipping_method === "STORE_PICKUP" ? `استلام من: ${order.pickup_branch}` : `توصيل إلى: ${order.governorate}، ${order.city}`}
                  </div>
                  <div className="font-black text-[#137c72] text-base">{formatEGP(order.total)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" aria-busy="true" />}>
      <AccountPageContent />
    </Suspense>
  );
}
