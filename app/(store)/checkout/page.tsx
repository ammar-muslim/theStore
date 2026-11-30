"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { formatEGP, EGYPT_GOVERNORATES } from "@/lib/utils";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useApp();

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    governorate: "القاهرة",
    city: "",
    address: "",
    notes: "",
    shipping_method: "HOME_DELIVERY" as "HOME_DELIVERY" | "STORE_PICKUP",
    pickup_branch: "",
    coupon_code: "",
  });

  const [couponState, setCouponState] = useState<{ valid?: boolean; discount?: number; error?: string } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const shippingFee = form.shipping_method === "STORE_PICKUP" || cartTotal >= 5000 ? 0 : 95;
  const discount = couponState?.discount || 0;
  const orderTotal = Math.max(0, cartTotal + shippingFee - discount);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleCoupon = async () => {
    setApplyingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: form.coupon_code, subtotal: cartTotal }),
      });
      const data = await res.json();
      if (!res.ok) setCouponState({ valid: false, error: data.error });
      else setCouponState({ valid: true, discount: data.discount });
    } catch {
      setCouponState({ valid: false, error: "خطأ في التحقق من الكود" });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || cart.length === 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          payment_method: "COD",
          coupon_code: couponState?.valid ? form.coupon_code : undefined,
          items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تسجيل الطلب");

      const order = data.order;
      const itemLines = cart.map(
        (item, index) =>
          `${index + 1}. ${item.name} — ${item.quantity} × ${formatEGP(item.price)} = ${formatEGP(item.price * item.quantity)}`
      );
      const shippingLines =
        form.shipping_method === "STORE_PICKUP"
          ? ["طريقة الاستلام: استلام من الفرع", `الفرع: ${form.pickup_branch}`]
          : [
              "طريقة الاستلام: توصيل للمنزل",
              `المحافظة: ${form.governorate}`,
              `المدينة / الحي: ${form.city}`,
              `العنوان: ${form.address}`,
            ];
      const message = [
        "السلام عليكم، أؤكد الطلب المسجل التالي والدفع عند الاستلام:",
        `رقم الطلب: ${order.order_number}`,
        "",
        "المنتجات:",
        ...itemLines,
        "",
        `الاسم: ${form.customer_name}`,
        `رقم الموبايل: ${form.customer_phone}`,
        `البريد الإلكتروني: ${form.customer_email}`,
        ...shippingLines,
        ...(form.notes.trim() ? [`ملاحظات: ${form.notes.trim()}`] : []),
        "",
        `المجموع الفرعي: ${formatEGP(order.subtotal)}`,
        ...(order.discount_amount > 0 ? [`الخصم: ${formatEGP(order.discount_amount)}`] : []),
        `الشحن: ${order.shipping_fee === 0 ? "مجاني" : formatEGP(order.shipping_fee)}`,
        `الإجمالي: ${formatEGP(order.total)}`,
        ...(couponState?.valid ? [`كود الخصم: ${form.coupon_code}`] : []),
      ].join("\n");

      window.localStorage.removeItem("2tech_cart");
      clearCart();
      window.location.assign(buildWhatsAppLink(message));
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "تعذر تسجيل الطلب");
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="text-7xl mb-6">🛒</div>
        <h1 className="text-2xl font-black text-slate-900 mb-3">السلة فارغة</h1>
        <p className="text-slate-500 mb-8">لا توجد منتجات في السلة. أضف منتجات أولًا ثم أكمل طلبك.</p>
        <Link href="/products" className="bg-[#f37021] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#d45f10] transition-colors">
          تصفح المنتجات
        </Link>
      </div>
    );
  }

  const BRANCHES = [
    "فرع سيتي ستارز - مدينة نصر",
    "فرع مول العرب - 6 أكتوبر",
    "فرع المعادي - شارع النصر",
    "فرع كايرو فيستيفال سيتي - التجمع الخامس",
    "فرع سان ستيفانو - الإسكندرية",
    "فرع المنصورة - شارع الجمهورية",
  ];

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-slate-900 mb-8">إتمام الطلب</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact info */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
              <h2 className="font-black text-lg text-slate-900">🧑 بيانات التواصل</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">الاسم الكامل *</label>
                  <input
                    required
                    minLength={2}
                    type="text"
                    value={form.customer_name}
                    onChange={(e) => set("customer_name", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                    placeholder="مثال: محمد أحمد"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">رقم الموبايل *</label>
                  <input
                    required
                    type="tel"
                    pattern="01[0-2,5][0-9]{8}"
                    title="أدخل رقم موبايل مصري صحيحًا مثل 01012345678"
                    value={form.customer_phone}
                    onChange={(e) => set("customer_phone", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                    placeholder="01012345678"
                    dir="ltr"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">البريد الإلكتروني *</label>
                  <input
                    required
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => set("customer_email", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                    placeholder="example@email.com"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            {/* Shipping method */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
              <h2 className="font-black text-lg text-slate-900">🚚 طريقة الاستلام</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { value: "HOME_DELIVERY", label: "توصيل للمنزل", sub: `رسوم ${cartTotal >= 5000 ? "مجانية" : "95 ج.م"}`, icon: "🏠" },
                  { value: "STORE_PICKUP", label: "استلام من فرع", sub: "مجاني - توفر فوري", icon: "🏪" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all
                      ${form.shipping_method === opt.value ? "border-[#f37021] bg-orange-50" : "border-slate-200 hover:border-slate-300"}`}
                  >
                    <input
                      type="radio"
                      name="shipping_method"
                      value={opt.value}
                      checked={form.shipping_method === opt.value}
                      onChange={(e) => set("shipping_method", e.target.value)}
                      className="accent-[#f37021]"
                    />
                    <div>
                      <div className="font-bold text-slate-800">{opt.icon} {opt.label}</div>
                      <div className="text-xs text-slate-500">{opt.sub}</div>
                    </div>
                  </label>
                ))}
              </div>

              {form.shipping_method === "HOME_DELIVERY" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1 block">المحافظة *</label>
                    <select
                      required
                      value={form.governorate}
                      onChange={(e) => set("governorate", e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1 block">المدينة / الحي *</label>
                    <input
                      required
                      type="text"
                      value={form.city}
                      onChange={(e) => set("city", e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                      placeholder="مثال: المعادي"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700 mb-1 block">العنوان بالتفصيل *</label>
                    <textarea
                      required
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm resize-none h-20"
                      placeholder="رقم الشارع، رقم العمارة، الدور، الشقة"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">اختر الفرع *</label>
                  <select
                    required
                    value={form.pickup_branch}
                    onChange={(e) => set("pickup_branch", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
                  >
                    <option value="">-- اختر فرعًا --</option>
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">ملاحظات إضافية (اختياري)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm resize-none h-16"
                  placeholder="مثال: اتصل قبل التوصيل بـ30 دقيقة"
                />
              </div>
            </div>

            {/* Cash on delivery */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
              <h2 className="font-black text-lg text-slate-900">💳 طريقة الدفع</h2>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800">
                <p className="font-bold">الدفع نقدًا عند الاستلام</p>
                <p className="mt-1">سيتم إرسال تفاصيل طلبك إلى واتساب لمراجعته وتأكيده.</p>
              </div>
            </div>
          </div>

          {/* Right: Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 sticky top-24 space-y-4">
              <h2 className="font-black text-lg text-slate-900">📋 ملخص الطلب</h2>

              {/* Cart items */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-[#f37021] shrink-0" />
                    <span className="flex-1 line-clamp-1 text-slate-700">{item.name}</span>
                    <span className="font-bold shrink-0">{item.quantity}×</span>
                    <span className="font-bold text-[#f37021] shrink-0">{formatEGP(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <hr className="border-slate-100" />

              {/* Coupon */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="كود خصم (مثال: 2TECH10)"
                  value={form.coupon_code}
                  onChange={(e) => { set("coupon_code", e.target.value); setCouponState(null); }}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#f37021]"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={handleCoupon}
                  disabled={applyingCoupon || !form.coupon_code}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                >
                  تطبيق
                </button>
              </div>
              {couponState && (
                <div className={`text-xs rounded-lg px-3 py-2 font-semibold ${couponState.valid ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                  {couponState.valid ? `✓ وفرت ${formatEGP(couponState.discount!)}` : `✕ ${couponState.error}`}
                </div>
              )}

              {/* Totals */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>المجموع الفرعي</span>
                  <span className="font-semibold">{formatEGP(cartTotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>الخصم</span>
                    <span className="font-semibold">-{formatEGP(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>رسوم الشحن</span>
                  <span className={`font-semibold ${shippingFee === 0 ? "text-emerald-600" : ""}`}>
                    {shippingFee === 0 ? "مجاني 🎉" : formatEGP(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-black pt-2 border-t border-slate-100">
                  <span>الإجمالي</span>
                  <span className="text-[#f37021]">{formatEGP(orderTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#f37021] hover:bg-[#d45f10] text-white py-4 rounded-xl font-black text-base transition-all shadow-lg disabled:opacity-60"
              >
                {submitting ? "⏳ جاري تسجيل الطلب..." : "✅ إرسال الطلب عبر واتساب"}
              </button>
              {submitError && (
                <p role="alert" className="text-sm text-red-600 text-center">
                  {submitError}
                </p>
              )}

              <p className="text-xs text-center text-slate-400">
                بالضغط على زر إرسال الطلب، ستنتقل إلى واتساب لإرسال التفاصيل.{" "}
                <Link href="/terms" className="text-[#f37021] hover:underline">الشروط والأحكام</Link>
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
