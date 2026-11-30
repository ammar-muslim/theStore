import type { OrderStatus, PaymentMethod, PaymentStatus, ShippingMethod } from "./types";

export function formatEGP(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")} ج.م`;
}

export function getDiscountPercent(price: number, oldPrice: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function getMonthlyInstallment(price: number, months = 24): number {
  return Math.ceil(price / months);
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function slugify(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return base || `item-${Date.now()}`;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: "قيد المراجعة", color: "bg-amber-100 text-amber-800 border-amber-200" },
  CONFIRMED: { label: "تم التأكيد", color: "bg-blue-100 text-blue-800 border-blue-200" },
  PROCESSING: { label: "جاري التجهيز", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  SHIPPED: { label: "خرج للتوصيل", color: "bg-purple-100 text-purple-800 border-purple-200" },
  DELIVERED: { label: "تم التسليم", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  CANCELLED: { label: "ملغي", color: "bg-red-100 text-red-800 border-red-200" },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  COD: "الدفع عند الاستلام",
  CARD_MOCK: "بطاقة بنكية (فيزا / ماستركارد - تجريبي)",
  VALU_MOCK: "تقسيط فاليو valU (تجريبي)",
  BANK_INSTALLMENT_MOCK: "تقسيط بنكي بدون فوائد (تجريبي)",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, { label: string; color: string }> = {
  PENDING: { label: "بانتظار الدفع", color: "bg-amber-100 text-amber-800" },
  PAID: { label: "مدفوع", color: "bg-emerald-100 text-emerald-800" },
  FAILED: { label: "فشل الدفع", color: "bg-red-100 text-red-800" },
  REFUNDED: { label: "مسترد", color: "bg-slate-100 text-slate-700" },
};

export const SHIPPING_METHOD_LABELS: Record<ShippingMethod, string> = {
  HOME_DELIVERY: "توصيل للمنزل (2-5 أيام عمل)",
  STORE_PICKUP: "استلام مجاني من أقرب فرع",
};

export const EGYPT_GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الشرقية",
  "الدقهلية",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "مطروح",
];
