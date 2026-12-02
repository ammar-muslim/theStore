"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck, ClipboardList, CreditCard, Home, LoaderCircle, MessageCircle, ShoppingCart, Store, Truck, UserRound } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { formatEGP, EGYPT_GOVERNORATES } from "@/lib/utils";
import type { StoreSettings } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useApp();
  const [storeSettings, setStoreSettings] = useState<Pick<StoreSettings, "shipping_fee" | "free_shipping_threshold" | "enable_home_delivery" | "enable_store_pickup" | "branches">>({
    shipping_fee: 95,
    free_shipping_threshold: 5000,
    enable_home_delivery: true,
    enable_store_pickup: false,
    branches: [],
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((response) => response.json())
      .then((data) => {
        if (data.settings) setStoreSettings(data.settings);
      })
      .catch(() => undefined);
  }, []);

  const [form, setForm] = useState({
    customer_name: DEMO_MODE ? "زائر تجريبي" : "",
    customer_email: DEMO_MODE ? "demo@example.test" : "",
    customer_phone: DEMO_MODE ? "01000000000" : "",
    governorate: "القاهرة",
    city: DEMO_MODE ? "مدينة تجريبية" : "",
    address: DEMO_MODE ? "عنوان تجريبي - لا يوجد توصيل" : "",
    notes: DEMO_MODE ? "طلب تجريبي لعرض وظائف المتجر" : "",
    shipping_method: "HOME_DELIVERY" as "HOME_DELIVERY" | "STORE_PICKUP",
    pickup_branch: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [demoOrderNumber, setDemoOrderNumber] = useState("");

  const shippingFee = form.shipping_method === "STORE_PICKUP" || cartTotal >= storeSettings.free_shipping_threshold
    ? 0
    : storeSettings.shipping_fee;
  const orderTotal = cartTotal + shippingFee;

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || cart.length === 0) return;
    if (!DEMO_MODE && !buildWhatsAppLink("")) {
      setSubmitError("لم يضف المتجر رقم واتساب للتأكيد بعد. يرجى التواصل مع إدارة المتجر.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          payment_method: "COD",
          items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تسجيل الطلب");

      const order = data.order;
      if (DEMO_MODE) {
        window.localStorage.removeItem("madar_cart");
        clearCart();
        setDemoOrderNumber(order.order_number);
        setSubmitting(false);
        return;
      }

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
        `الشحن: ${order.shipping_fee === 0 ? "مجاني" : formatEGP(order.shipping_fee)}`,
        `الإجمالي: ${formatEGP(order.total)}`,
      ].join("\n");

      window.localStorage.removeItem("madar_cart");
      clearCart();
      const whatsAppUrl = buildWhatsAppLink(message);
      if (!whatsAppUrl) throw new Error("لم يتم إعداد رقم واتساب المتجر");
      window.location.assign(whatsAppUrl);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "تعذر تسجيل الطلب");
      setSubmitting(false);
    }
  };

  if (demoOrderNumber) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <CircleCheck size={56} className="mx-auto mb-6 text-emerald-600" aria-hidden="true" />
        <h1 className="text-2xl font-black text-slate-900 mb-3">تمت محاكاة الطلب بنجاح</h1>
        <p className="text-slate-600 mb-3">هذه نسخة للعرض فقط. لم يتم إنشاء طلب حقيقي أو حفظ بيانات أو تحصيل أي أموال.</p>
        <p className="text-sm text-slate-500 mb-8">رقم المحاكاة: <span className="font-bold text-slate-800" dir="ltr">{demoOrderNumber}</span></p>
        <Link href="/products" className="inline-flex bg-[#137c72] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#0b5e58] transition-colors">
          العودة إلى المتجر
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <ShoppingCart size={48} strokeWidth={1.4} className="mx-auto mb-6 text-slate-400" aria-hidden="true" />
        <h1 className="text-2xl font-black text-slate-900 mb-3">السلة فارغة</h1>
        <p className="text-slate-500 mb-8">لا توجد منتجات في السلة. أضف منتجات أولًا ثم أكمل طلبك.</p>
        <Link href="/products" className="bg-[#137c72] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#0b5e58] transition-colors">
          تصفح المنتجات
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-slate-900 mb-3">إتمام الطلب</h1>
      {DEMO_MODE && (
        <p className="mb-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          وضع العرض التجريبي: يمكنك تجربة خطوات الطلب دون شراء أو دفع أو حفظ بيانات شخصية أو إرسالها إلى أي جهة.
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact info */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
              <h2 className="flex items-center gap-2 font-black text-lg text-slate-900"><UserRound size={19} aria-hidden="true" />بيانات التواصل</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">الاسم الكامل *</label>
                  <input
                    required
                    readOnly={DEMO_MODE}
                    minLength={2}
                    type="text"
                    value={form.customer_name}
                    onChange={(e) => set("customer_name", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                    placeholder="مثال: محمد أحمد"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">رقم الموبايل *</label>
                  <input
                    required
                    readOnly={DEMO_MODE}
                    type="tel"
                    pattern="01[0-2,5][0-9]{8}"
                    title="أدخل رقم موبايل مصري صحيحًا مثل 01012345678"
                    value={form.customer_phone}
                    onChange={(e) => set("customer_phone", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                    placeholder="01012345678"
                    dir="ltr"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">البريد الإلكتروني *</label>
                  <input
                    required
                    readOnly={DEMO_MODE}
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => set("customer_email", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                    placeholder="example@email.com"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            {/* Shipping method */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
              <h2 className="flex items-center gap-2 font-black text-lg text-slate-900"><Truck size={19} aria-hidden="true" />طريقة الاستلام</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ...(storeSettings.enable_home_delivery ? [{ value: "HOME_DELIVERY", label: "توصيل إلى العنوان", sub: "تظهر رسوم التوصيل في ملخص الطلب", Icon: Home }] : []),
                  ...(storeSettings.enable_store_pickup && storeSettings.branches.length > 0 ? [{ value: "STORE_PICKUP", label: "استلام من الفرع", sub: "اختر أحد الفروع المتاحة", Icon: Store }] : []),
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all
                      ${form.shipping_method === opt.value ? "border-[#137c72] bg-emerald-50" : "border-slate-200 hover:border-slate-300"}`}
                  >
                    <input
                      type="radio"
                      name="shipping_method"
                      value={opt.value}
                      checked={form.shipping_method === opt.value}
                      onChange={(e) => set("shipping_method", e.target.value)}
                      className="accent-[#137c72]"
                    />
                    <div>
                      <div className="flex items-center gap-2 font-bold text-slate-800"><opt.Icon size={18} aria-hidden="true" />{opt.label}</div>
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
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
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
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                      placeholder="مثال: المعادي"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700 mb-1 block">العنوان بالتفصيل *</label>
                    <textarea
                      required
                      readOnly={DEMO_MODE}
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm resize-none h-20"
                      placeholder="رقم الشارع، رقم العمارة، الدور، الشقة"
                    />
                  </div>
                </div>
              ) : form.shipping_method === "STORE_PICKUP" ? (
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">اختر الفرع *</label>
                  <select
                    required
                    value={form.pickup_branch}
                    onChange={(e) => set("pickup_branch", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
                  >
                    <option value="">-- اختر فرعًا --</option>
                    {storeSettings.branches.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
                  </select>
                </div>
              ) : null}

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">ملاحظات إضافية (اختياري)</label>
                <textarea
                  readOnly={DEMO_MODE}
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm resize-none h-16"
                  placeholder="مثال: اتصل قبل التوصيل بـ30 دقيقة"
                />
              </div>
            </div>

            {/* Cash on delivery */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
              <h2 className="flex items-center gap-2 font-black text-lg text-slate-900"><CreditCard size={19} aria-hidden="true" />طريقة الدفع</h2>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800">
                <p className="font-bold">{DEMO_MODE ? "محاكاة إتمام الطلب" : "الدفع نقدًا عند الاستلام"}</p>
                <p className="mt-1">{DEMO_MODE ? "لا توجد عملية دفع أو شراء فعلية في نسخة العرض." : "سيتم إرسال تفاصيل طلبك إلى واتساب لمراجعته وتأكيده."}</p>
              </div>
            </div>
          </div>

          {/* Right: Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 sticky top-24 space-y-4">
              <h2 className="flex items-center gap-2 font-black text-lg text-slate-900"><ClipboardList size={19} aria-hidden="true" />ملخص الطلب</h2>

              {/* Cart items */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-[#137c72] shrink-0" />
                    <span className="flex-1 line-clamp-1 text-slate-700">{item.name}</span>
                    <span className="font-bold shrink-0">{item.quantity}×</span>
                    <span className="font-bold text-[#137c72] shrink-0">{formatEGP(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <hr className="border-slate-100" />

              {/* Totals */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>المجموع الفرعي</span>
                  <span className="font-semibold">{formatEGP(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>رسوم الشحن</span>
                  <span className={`font-semibold ${shippingFee === 0 ? "text-emerald-600" : ""}`}>
                    {shippingFee === 0 ? <span className="inline-flex items-center gap-1">مجاني <CircleCheck size={14} aria-hidden="true" /></span> : formatEGP(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-black pt-2 border-t border-slate-100">
                  <span>الإجمالي</span>
                  <span className="text-[#137c72]">{formatEGP(orderTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#137c72] hover:bg-[#0b5e58] text-white py-4 rounded-xl font-black text-base transition-all shadow-lg disabled:opacity-60"
                style={{ backgroundColor: "#137c72", color: "#ffffff" }}
              >
                {submitting ? <span className="inline-flex items-center justify-center gap-2"><LoaderCircle size={17} className="animate-spin" aria-hidden="true" />{DEMO_MODE ? "جاري محاكاة الطلب..." : "جاري تسجيل الطلب..."}</span> : DEMO_MODE ? <span className="inline-flex items-center justify-center gap-2"><CircleCheck size={17} aria-hidden="true" />تسجيل طلب تجريبي</span> : <span className="inline-flex items-center justify-center gap-2"><MessageCircle size={17} aria-hidden="true" />إرسال الطلب عبر واتساب</span>}
              </button>
              {submitError && (
                <p role="alert" className="text-sm text-red-600 text-center">
                  {submitError}
                </p>
              )}

              <p className="text-xs text-center text-slate-400">
                {DEMO_MODE ? "لن يتم إرسال طلب حقيقي أو مشاركة بياناتك خارج الموقع." : "بالضغط على زر إرسال الطلب، ستنتقل إلى واتساب لإرسال التفاصيل."}{" "}
                <Link href="/terms" className="text-[#137c72] hover:underline">الشروط والأحكام</Link>
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
