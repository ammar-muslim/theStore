"use client";
import { useState, useEffect, useCallback } from "react";
import { Check, CircleX, X } from "lucide-react";
import { formatEGP, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_METHOD_LABELS, SHIPPING_METHOD_LABELS } from "@/lib/utils";
import type { Order } from "@/lib/types";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = useCallback((msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); }, []);

  const load = useCallback(async (): Promise<Order[]> => {
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "تعذر تحميل الطلبات");
    return data.orders || [];
  }, []);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (!active) return;
        setOrders(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoading(false);
        showToast(err instanceof Error ? err.message : "تعذر تحميل الطلبات", false);
      });
    return () => { active = false; };
  }, [load, showToast]);

  const handleUpdateOrder = async (id: number, status: string, payment_status: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, payment_status }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      showToast("تم تحديث حالة الطلب");
      setOrders(await load());
      setSelected((prev) => prev ? { ...prev, status: status as Order["status"], payment_status: payment_status as Order["payment_status"] } : null);
    } catch (err) { showToast(err instanceof Error ? err.message : "خطأ", false); }
    finally { setUpdating(false); }
  };

  const filtered = statusFilter ? orders.filter((o) => o.status === statusFilter) : orders;

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed top-5 left-1/2 -translate-x-1/2 z-[9999] px-5 py-3 rounded-xl text-white font-bold shadow-xl ${toast.ok ? "bg-emerald-600" : "bg-red-600"}`}>
          {toast.ok ? <Check size={16} aria-hidden="true" /> : <CircleX size={16} aria-hidden="true" />} {toast.msg}
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">إدارة الطلبات</h1>
          <p className="text-sm text-slate-500">{orders.length} طلب إجمالي</p>
        </div>
        <div className="flex gap-3">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:border-[#137c72]">
            <option value="">كل الطلبات</option>
            {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">⏳ جاري التحميل...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-right px-5 py-3 font-bold text-slate-600">الطلب</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600 hidden sm:table-cell">العميل</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600">المجموع</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600">الحالة</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600 hidden md:table-cell">الدفع</th>
                  <th className="text-right px-4 py-3 font-bold text-slate-600">تفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-bold text-slate-800">{o.order_number}</div>
                      <div className="text-xs text-slate-400">{new Date(o.created_at).toLocaleDateString("ar-EG")}</div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <div className="font-semibold text-slate-700">{o.customer_name}</div>
                      <div className="text-xs text-slate-400">{o.customer_phone}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#137c72]">{formatEGP(o.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${ORDER_STATUS_LABELS[o.status]?.color}`}>
                        {ORDER_STATUS_LABELS[o.status]?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${PAYMENT_STATUS_LABELS[o.payment_status]?.color}`}>
                        {PAYMENT_STATUS_LABELS[o.payment_status]?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(o)} className="text-xs font-semibold text-blue-600 hover:underline">
                        عرض
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && <div className="text-center py-12 text-slate-400">لا توجد طلبات</div>}
        </div>
      )}

      {/* Order detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-black text-xl">طلب #{selected.order_number}</h2>
              <button onClick={() => setSelected(null)} className="text-slate-500" aria-label="إغلاق تفاصيل الطلب"><X size={21} aria-hidden="true" /></button>
            </div>
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Customer info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  ["العميل", selected.customer_name],
                  ["الموبايل", selected.customer_phone],
                  ["البريد", selected.customer_email],
                  ["طريقة الشحن", SHIPPING_METHOD_LABELS[selected.shipping_method]],
                  ["طريقة الدفع", PAYMENT_METHOD_LABELS[selected.payment_method]],
                  ["التاريخ", new Date(selected.created_at).toLocaleDateString("ar-EG")],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div className="text-xs text-slate-400 font-semibold mb-0.5">{k}</div>
                    <div className="font-bold text-slate-800">{v}</div>
                  </div>
                ))}
              </div>

              <div className="text-sm bg-slate-50 rounded-xl p-3">
                <span className="font-bold text-slate-600">العنوان: </span>
                <span>{selected.shipping_method === "STORE_PICKUP" ? selected.pickup_branch : `${selected.governorate}، ${selected.city}، ${selected.address}`}</span>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-bold text-slate-800 mb-3">المنتجات</h3>
                <div className="space-y-2">
                  {selected.items?.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl text-sm">
                      <span className="flex-1 font-semibold">{item.product_name}</span>
                      <span className="text-slate-500">{item.quantity}×</span>
                      <span className="font-bold">{formatEGP(item.unit_price)}</span>
                      <span className="text-[#137c72] font-bold">{formatEGP(item.line_total)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between font-black text-base mt-3 pt-3 border-t">
                  <span>الإجمالي</span>
                  <span className="text-[#137c72]">{formatEGP(selected.total)}</span>
                </div>
              </div>

              {/* Update status */}
              <div>
                <h3 className="font-bold text-slate-800 mb-3">تحديث حالة الطلب</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 mb-1 block">حالة الطلب</label>
                    <select
                      defaultValue={selected.status}
                      id="status-select"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#137c72]"
                    >
                      {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 mb-1 block">حالة الدفع</label>
                    <select
                      defaultValue={selected.payment_status}
                      id="payment-select"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#137c72]"
                    >
                      {Object.entries(PAYMENT_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  disabled={updating}
                  onClick={() => {
                    const s = (document.getElementById("status-select") as HTMLSelectElement).value;
                    const p = (document.getElementById("payment-select") as HTMLSelectElement).value;
                    handleUpdateOrder(selected.id, s, p);
                  }}
                  className="mt-3 bg-[#137c72] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#0b5e58] transition-colors disabled:opacity-60"
                >
                  {updating ? "⏳ جاري الحفظ..." : "حفظ التحديث"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
